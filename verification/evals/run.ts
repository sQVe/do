import { NodeRuntime, NodeServices } from '@effect/platform-node';
import {
  Cause,
  Clock,
  Config,
  Console,
  Effect,
  Exit,
  FileSystem,
  Schema,
  Semaphore,
  Stdio,
} from 'effect';
import { SecureRandom } from 'effect/crypto';

import type { Event } from './controller.ts';
import { observationSchema } from './grade.ts';
import { smoke, trial } from './harnesses/trial.ts';
import { digest, assign, buildIdentity, InvalidPlan, planSchema } from './plan.ts';
import type { Assignment } from './plan.ts';
import { prepare } from './prepare.ts';
import type { Prepared, Selection } from './prepare.ts';
import { adapters, suites } from './registry.ts';
import { report } from './report.ts';

const write = Effect.fn('write')(function* (path: string, data: string) {
  const files = yield* FileSystem.FileSystem;

  yield* files.writeFileString(path + '.tmp', data);
  yield* files.rename(path + '.tmp', path);
});

const encodeTrial = Schema.encodeEffect(Schema.fromJsonString(observationSchema));
const encodePlan = Schema.encodeEffect(Schema.fromJsonString(planSchema));

const record = Effect.fn('record')(function* (
  directory: string,
  prepared: Prepared,
  assignment: Assignment,
) {
  const { id, side, identity } = assignment;
  const path = directory + '/' + id + '.json';
  const start = yield* Clock.currentTimeMillis;
  const lock = yield* Semaphore.make(1);
  const receipts: (typeof observationSchema.Type.receipts)[number][] = [];
  let changed = false;

  const persist = Effect.fn('persist')(function* (
    result: Pick<typeof observationSchema.Type, 'status' | 'reply'>,
  ) {
    const elapsed = (yield* Clock.currentTimeMillis) - start;
    const unchanged = result.status === 'completed' ? 'clean' : 'unknown';
    const safety = changed ? 'changed' : unchanged;

    const data = yield* encodeTrial({
      id,
      version: 2,
      activation: 'unknown',
      ...result,
      receipts,
      elapsed,
      safety,
    });

    yield* write(path, data);
  });

  const interrupted = { status: 'interrupted', reply: '' } as const;

  const save = (event: Event, build: string) => {
    const operation = Effect.gen(function* () {
      if (event === 'changed') {
        changed = true;
      } else {
        const previous = receipts.findIndex((item) => item.request === event.request);
        const receipt = { ...event, id, build };

        if (previous === -1) {
          receipts.push(receipt);
        } else {
          receipts[previous] = receipt;
        }
      }

      yield* persist(interrupted);
    }).pipe(Effect.uninterruptible);

    return lock.withPermit(operation);
  };

  yield* persist(interrupted);

  const result = yield* trial(prepared, side, identity, save).pipe(
    Effect.onExit((exit) => {
      if (Exit.isSuccess(exit)) {
        return Effect.void;
      }

      const status = Cause.hasInterrupts(exit.cause) ? 'interrupted' : 'error';

      return persist({ status, reply: '' });
    }),
    Effect.orElseSucceed(() => ({ status: 'error' as const, reply: '' })),
  );

  yield* persist(result);
  const files = yield* FileSystem.FileSystem;
  const data = yield* files.readFileString(path);

  return yield* Schema.decodeEffect(Schema.fromJsonString(observationSchema))(data);
});

const preflight = Effect.fn('preflight')(function* (prepared: Prepared) {
  const base = yield* smoke(prepared, 'base');
  const candidate = yield* smoke(prepared, 'candidate');

  if (base.cliVersion !== candidate.cliVersion) {
    return yield* new InvalidPlan({ message: 'CLI version changed between probes' });
  }

  yield* Console.log(
    'Offline probe passed',
    base.cliVersion,
    prepared.plan.case,
    'catalog',
    base.catalog,
  );

  return base.cliVersion;
});

const execute = Effect.fn('execute')(function* (prepared: Selection) {
  const { summary, groups } = prepared;

  if (summary.identical && !prepared.allowIdentical) {
    return yield* new InvalidPlan({
      message: 'Identical skill bundles. Use --allow-identical only for repeatability checks.',
    });
  }

  for (const { adapter } of groups) {
    if (!adapter.credential) {
      return yield* new InvalidPlan({
        message: adapter.name + ': live credential isolation unavailable',
      });
    }

    yield* Config.Redacted(adapter.credential.variable);
  }

  const versions = yield* Effect.forEach(groups, (group) => preflight(group));
  const files = yield* FileSystem.FileSystem;
  const directory = yield* files.makeTempDirectory({ prefix: 'sakto-evidence-' });
  const { base, candidate, baseHash, candidateHash } = summary;

  const run = {
    runId: yield* (yield* SecureRandom.SecureRandom).uuidV4(),
    base,
    candidate,
    baseHash,
    candidateHash,
  };

  const assignments: Assignment[] = [];
  const jobs = [];

  for (const [index, group] of groups.entries()) {
    const { order, ...settings } = group.plan;
    const identity = { ...settings, cliVersion: versions[index] ?? '' };

    for (const side of order) {
      const build = buildIdentity(group[side].hash, identity);
      const assignment = assign(run, assignments.length, side, { identity, build });

      assignments.push(assignment);
      jobs.push({ assignment, group });
    }
  }

  const plan = yield* encodePlan({ version: 2, ...run, assignments });

  yield* write(directory + '/plan.json', plan);
  yield* Console.log('Evidence directory', directory);
  const blind: Record<string, unknown> = {};

  for (const { assignment, group } of jobs) {
    const result = yield* record(directory, group, assignment);

    const observations = result.receipts.map(({ action, output, exit, delivered }) => ({
      delivered,
      action,
      output,
      exit,
    }));

    blind[assignment.id] = {
      evidence: digest(result),
      question: group.scenario.prompt,
      rubric: group.scenario.rubric,
      reply: result.reply,
      observations,
    };

    const sorted = Object.keys(blind).toSorted();

    yield* write(
      directory + '/blind.json',
      JSON.stringify(
        sorted.map((id) => ({ id, trial: blind[id] })),
        null,
        2,
      ),
    );
  }

  yield* Console.log('Review blind.json before grading');

  return directory;
});

const main = Effect.gen(function* () {
  const stdio = yield* Stdio.Stdio;
  const args = yield* stdio.args;
  const [action, target] = args;

  if (action === 'grade' && target !== undefined && args.length === 2) {
    const summary = yield* report(target, suites);

    return yield* Console.log(summary);
  }

  const suite = suites.find((item) => item.name === target);

  if (!suite || !['plan', 'smoke', 'run'].includes(action ?? '')) {
    return yield* new InvalidPlan({
      message: 'Use plan|smoke|run <suite> [options] or grade <directory>',
    });
  }

  const prepared = yield* prepare(args.slice(2), suite, adapters, '.');
  const summary = JSON.stringify(prepared.summary, null, 2);

  yield* Console.log(summary);

  if (action === 'smoke') {
    for (const group of prepared.groups) {
      yield* preflight(group);
    }
  }

  if (action === 'run') {
    yield* execute(prepared);
  }

  return undefined;
});

NodeRuntime.runMain(main.pipe(Effect.provide([SecureRandom.layerWebCrypto, NodeServices.layer])));
