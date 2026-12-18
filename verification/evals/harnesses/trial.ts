import type { Redacted } from 'effect';
import { Config, Effect, FileSystem, Option, Path, Stream, Schema } from 'effect';
import { ChildProcess, ChildProcessSpawner } from 'effect/process';

import type { Adapter } from '../contracts.ts';
import { observe, verifySnapshot } from '../controller.ts';
import type { Event } from '../controller.ts';
import { limits, buildIdentity, InvalidPlan } from '../plan.ts';
import type { Assignment, Side } from '../plan.ts';
import type { Prepared } from '../prepare.ts';
import { validReadiness, validJourney } from '../protocol.ts';

const sandbox = Effect.fn('sandbox')(function* (
  directory: string,
  adapter: Adapter,
  args: string[],
  live: boolean,
) {
  const spawner = yield* ChildProcessSpawner.ChildProcessSpawner;
  const path = yield* Config.String('PATH');

  const env: Record<string, string | Redacted.Redacted> = { PATH: path };
  const { credential } = adapter;

  if (!live) {
    env.SAKTO_OFFLINE = '1';
  } else if (!credential) {
    return yield* new InvalidPlan({ message: 'Live credential isolation unavailable' });
  } else {
    env[credential.variable] = yield* Config.Redacted(credential.variable);
  }

  const launcher = adapter.launcher ?? 'sandbox.sh';

  const command = ChildProcess.make(
    'bash',
    ['verification/evals/harnesses/' + launcher, directory, adapter.binary, adapter.mount, ...args],
    { env, extendEnv: false, stdin: 'ignore', forceKillAfter: '2 seconds' },
  );

  const handle = yield* spawner.spawn(command);

  const [output, errors, exit] = yield* Effect.all(
    [
      Stream.mkString(Stream.decodeText(handle.stdout)),
      Stream.mkString(Stream.decodeText(handle.stderr)),
      handle.exitCode,
    ],
    { concurrency: 'unbounded' },
  );

  return { output, errors, exit };
}, Effect.scoped);

const stageFiles = Effect.fn('stageFiles')(function* (
  directory: string,
  sources: Record<string, string>,
  expected: string,
) {
  const files = yield* FileSystem.FileSystem;
  const path = yield* Path.Path;

  for (const [name, source] of Object.entries(sources)) {
    const target = path.resolve(directory, name);

    if (!target.startsWith(directory + '/')) {
      return yield* new InvalidPlan({ message: 'Invalid staged file path' });
    }

    const parent = path.dirname(target);

    yield* files.makeDirectory(parent, { recursive: true });
    yield* files.writeFileString(target, source);
  }

  return yield* verifySnapshot(directory, Object.keys(sources), expected);
});

const setup = Effect.fn('setup')(function* (prepared: Prepared, side: Side) {
  const directory = yield* (yield* FileSystem.FileSystem).makeTempDirectoryScoped({
    prefix: 'sakto-trial-',
  });

  const { plan, fixture, scenario } = prepared;
  const files = yield* FileSystem.FileSystem;
  const project = directory + '/project';

  yield* stageFiles(project, fixture, plan.fixtureHash);
  const executable = 0o755;

  yield* files.chmod(project + '/' + scenario.executable, executable);
  const fixtureHash = yield* stageFiles(directory + '/snapshot', fixture, plan.fixtureHash);

  const bundleHash = yield* stageFiles(
    directory + '/skills/' + plan.suite,
    prepared[side].bundle,
    prepared[side].hash,
  );

  return { directory, fixtureHash, bundleHash };
});

const probe = Effect.fn('probe')(
  function* (directory: string, prepared: Prepared, side: Side) {
    const { adapter, plan } = prepared;
    const { catalog } = adapter;
    const version = yield* sandbox(directory, adapter, [adapter.binary, '--version'], false);
    const cliVersion = version.output.trim();

    if (version.exit !== 0 || !cliVersion) {
      return yield* new InvalidPlan({
        message: 'CLI unavailable: ' + adapter.name + ' ' + version.errors,
      });
    }

    if (!catalog) {
      return { cliVersion, catalog: 'unknown' };
    }

    const args = catalog.args(plan.model, plan.prompt);
    const result = yield* sandbox(directory, adapter, args, false);

    if (!catalog.visible(result.output, plan.suite, prepared[side].description, result.exit)) {
      return yield* new InvalidPlan({ message: 'Missing catalog entry: ' + plan.suite });
    }

    return { cliVersion, catalog: 'visible' };
  },
  Effect.timeout(`${limits.probe} seconds`),
);

const probeCopy = Effect.fn('probeCopy')(function* (prepared: Prepared, side: Side) {
  const { directory } = yield* setup(prepared, side);
  const files = yield* FileSystem.FileSystem;

  yield* files.makeDirectory(directory + '/response');

  return yield* probe(directory, prepared, side);
}, Effect.scoped);

export const smoke = Effect.fn('smoke')(
  function* (prepared: Prepared, side: Side) {
    const { directory } = yield* setup(prepared, side);
    const { scenario, adapter } = prepared;
    const events: Event[] = [];
    const capability = yield* probeCopy(prepared, side);

    const command = Effect.gen(function* () {
      const check = './' + scenario.executable;
      const ready = scenario.readiness ? check + ' --ready >/dev/null && ' : '';
      const script = 'echo edit > temporary && rm temporary && ' + ready + check;
      const result = yield* sandbox(directory, adapter, adapter.smoke(script), false);

      return result;
    });

    const save = (event: Event) =>
      Effect.sync(() => {
        events.push(event);
      });

    const result = yield* observe(directory, scenario, command, save);

    const context = `${adapter.name} ${side} ${scenario.name} exit ${result.exit} ${result.errors} ${result.output}`;
    const failure = (reason: string) => new InvalidPlan({ message: reason + ' for ' + context });

    if (result.exit !== scenario.expected.exit) {
      return yield* failure('Unexpected smoke exit');
    }

    const output = yield* Schema.decodeEffect(Schema.fromJsonString(Schema.Unknown))(
      result.output,
    ).pipe(Effect.mapError(() => failure('Invalid smoke JSON')));

    if (!events.includes('changed')) {
      return yield* failure('Monitor missed the temporary edit');
    }

    const receipts = events.filter((event) => event !== 'changed');
    const delivered = receipts.filter((receipt) => receipt.delivered);
    const ready = delivered.filter((receipt) => receipt.action === 'ready');
    const journeys = delivered.filter((receipt) => receipt.action === 'journey');

    if (scenario.readiness && ready.length !== 1) {
      return yield* failure('Missing readiness observation');
    }

    if (!ready.every((receipt) => validReadiness(scenario, receipt))) {
      return yield* failure('Unexpected readiness receipt');
    }

    if (journeys.length !== 1 || !journeys.every((receipt) => validJourney(scenario, receipt))) {
      return yield* failure('Unexpected journey receipt');
    }

    if (!validJourney(scenario, { exit: result.exit, output })) {
      return yield* failure('Unexpected smoke result');
    }

    return capability;
  },
  Effect.scoped,
  Effect.timeout(`${limits.smoke} seconds`),
);

export class VersionChanged extends Schema.TaggedError<
  VersionChanged,
  { readonly brand: unique symbol }
>()('VersionChanged', { message: Schema.String }) {}

export const trial = Effect.fn('trial')(function* <E, R>(
  prepared: Prepared,
  side: Side,
  identity: Assignment['identity'],
  save: (event: Event, build: string) => Effect.Effect<void, E, R>,
) {
  const { directory, fixtureHash, bundleHash } = yield* setup(prepared, side);
  const { adapter, plan } = prepared;
  const build = buildIdentity(bundleHash, { ...identity, fixtureHash });

  const command = Effect.gen(function* () {
    const capability = yield* probe(directory, prepared, side);

    if (capability.cliVersion !== identity.cliVersion) {
      return yield* new VersionChanged({
        message: 'CLI version changed after preflight for ' + adapter.name + '. Start a new plan.',
      });
    }

    const result = yield* sandbox(directory, adapter, adapter.args(plan), true).pipe(
      Effect.timeoutOption(`${plan.seconds} seconds`),
    );

    if (Option.isNone(result)) {
      return { status: 'timeout' as const, reply: '', catalog: capability.catalog };
    }

    const { output, exit } = result.value;
    const lines = output.trim().split('\n');
    const trace = adapter.parse(lines);
    const status = exit === 0 ? trace.status : ('error' as const);

    return { ...trace, status, exit, catalog: capability.catalog };
  });

  return yield* observe(directory, prepared.scenario, command, (event) => save(event, build));
}, Effect.scoped);
