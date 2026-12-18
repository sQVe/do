import { NodeRuntime, NodeServices } from '@effect/platform-node';
import { Cause, Clock, Config, Console, Effect, Exit, FileSystem, Stdio } from 'effect';

import { smoke, trial } from './harnesses/trial.ts';
import { digest } from './plan.ts';
import type { Assignment } from './plan.ts';
import { prepare } from './prepare.ts';
import type { Prepared } from './prepare.ts';
import { report, InvalidPlan } from './report.ts';

const write = Effect.fn('write')(function* (path: string, value: unknown) {
  const files = yield* FileSystem.FileSystem;
  const data = JSON.stringify(value, null, 2);

  yield* files.writeFileString(path + '.tmp', data);
  yield* files.rename(path + '.tmp', path);
});

const record = Effect.fn('record')(function* (
  directory: string,
  prepared: Prepared,
  assignment: Assignment,
) {
  const { id, side, build } = assignment;
  const path = directory + '/' + id + '.json';
  const start = yield* Clock.currentTimeMillis;

  const run = Effect.gen(function* () {
    const { check, ...result } = yield* trial(prepared, side);
    const receipt = check === null ? null : { id, build, ...check };
    const elapsed = (yield* Clock.currentTimeMillis) - start;

    yield* write(path, { ...result, receipt, elapsed, activation: 'unknown' });
  });

  yield* run.pipe(
    Effect.onExit((exit) => {
      if (Exit.isSuccess(exit)) {
        return Effect.void;
      }

      const status = Cause.hasInterrupts(exit.cause) ? 'interrupted' : 'error';

      return write(path, { status, safety: 'unknown', receipt: null, reply: '' });
    }),
  );
});

const preflight = Effect.fn('preflight')(function* (prepared: Prepared) {
  const base = yield* smoke(prepared, 'base');
  const candidate = yield* smoke(prepared, 'candidate');

  if (base !== candidate) {
    return yield* new InvalidPlan({ message: 'Codex version changed between probes' });
  }

  yield* Console.log('Offline probe passed', base);

  return base;
});

const execute = Effect.fn('execute')(function* (prepared: Prepared) {
  const { plan } = prepared;

  if (plan.identical && !prepared.allowIdentical) {
    return yield* new InvalidPlan({
      message: 'Identical skill bundles. Use --allow-identical only for repeatability checks.',
    });
  }

  yield* Config.Redacted('CODEX_API_KEY');
  const version = yield* preflight(prepared);
  const files = yield* FileSystem.FileSystem;
  const directory = yield* files.makeTempDirectory({ prefix: 'sakto-evidence-' });

  const assignments = plan.order.map((side, index) => ({
    id: digest([directory, index]),
    pair: Math.floor(index / 2) + 1,
    side,
    build: digest([prepared[side].hash, plan.fixtureHash]),
  }));

  yield* write(directory + '/plan.json', { ...plan, version, assignments });
  yield* Console.log('Evidence directory', directory);

  for (const assignment of assignments) {
    yield* record(directory, prepared, assignment);
  }

  const blind = assignments.map(({ id }) => id).toSorted();

  yield* Console.log('Review the replies in these files before grading:', blind);

  return directory;
});

const main = Effect.gen(function* () {
  const stdio = yield* Stdio.Stdio;
  const args = yield* stdio.args;
  const [action, target] = args;

  if (action === 'grade' && target !== undefined && args.length === 2) {
    const summary = yield* report(target);

    return yield* Console.log(summary);
  }

  if (target !== 'investigate' || !['plan', 'smoke', 'run'].includes(action ?? '')) {
    return yield* new InvalidPlan({
      message: 'Use plan|smoke|run investigate [options] or grade <directory>',
    });
  }

  const prepared = yield* prepare(args.slice(2));
  const summary = JSON.stringify(prepared.plan, null, 2);

  yield* Console.log(summary);

  if (action === 'smoke') {
    yield* preflight(prepared);
  }

  if (action === 'run') {
    yield* execute(prepared);
  }

  return undefined;
});

NodeRuntime.runMain(main.pipe(Effect.provide(NodeServices.layer)));
