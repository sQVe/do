import { Config, Effect, FileSystem, Option, Schema, Stream } from 'effect';
import { ChildProcess, ChildProcessSpawner } from 'effect/process';

import { observe } from '../controller.ts';
import { exportCase } from '../investigate/export.ts';
import type { Side } from '../plan.ts';
import type { Prepared } from '../prepare.ts';
import { InvalidPlan } from '../report.ts';
import { readTrace } from './codex.ts';

const sandbox = Effect.fn('sandbox')(function* (directory: string, args: string[], live: boolean) {
  const spawner = yield* ChildProcessSpawner.ChildProcessSpawner;
  const path = yield* Config.String('PATH');

  const env = live
    ? { PATH: path, CODEX_API_KEY: yield* Config.Redacted('CODEX_API_KEY') }
    : { PATH: path };

  const command = ChildProcess.make(
    'bash',
    ['verification/evals/harnesses/sandbox.sh', directory, ...args],
    { env, stdin: 'ignore', forceKillAfter: '2 seconds' },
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

const setup = Effect.fn('setup')(function* (prepared: Prepared, side: Side) {
  const files = yield* FileSystem.FileSystem;
  const directory = yield* files.makeTempDirectoryScoped({ prefix: 'sakto-trial-' });
  const project = directory + '/project';
  const skill = directory + '/skills/investigate';

  yield* files.makeDirectory(project + '/verification', { recursive: true });
  yield* files.makeDirectory(skill + '/playbooks', { recursive: true });

  for (const [name, source] of Object.entries(prepared.fixture)) {
    yield* files.writeFileString(project + '/' + name, source);
  }

  const executable = 0o755;

  yield* files.chmod(project + '/' + exportCase.executable, executable);

  for (const [name, source] of Object.entries(prepared[side].bundle)) {
    yield* files.writeFileString(skill + '/' + name, source);
  }

  return directory;
});

const catalog = Effect.fn('catalog')(function* (directory: string, prepared: Prepared, side: Side) {
  const args = [
    'codex',
    '--disable',
    'omit_skill_descriptions',
    'debug',
    'prompt-input',
    '-c',
    'model=' + JSON.stringify(prepared.plan.model),
    prepared.plan.prompt,
  ];

  const probe = yield* sandbox(directory, args, false).pipe(Effect.timeout('15 seconds'));

  if (probe.exit !== 0) {
    return yield* new InvalidPlan({ message: 'Codex catalog check failed: ' + probe.errors });
  }

  if (!probe.output.includes('investigate: ' + prepared[side].description)) {
    return yield* new InvalidPlan({ message: 'Missing investigate description in Codex catalog' });
  }

  return true;
});

export const smoke = Effect.fn('smoke')(
  function* (prepared: Prepared, side: Side) {
    const directory = yield* setup(prepared, side);

    const command = Effect.gen(function* () {
      yield* catalog(directory, prepared, side);
      const version = yield* sandbox(directory, ['codex', '--version'], false);

      const check = yield* sandbox(
        directory,
        [
          'codex',
          'sandbox',
          '-c',
          'sandbox_mode="workspace-write"',
          '--',
          'sh',
          '-c',
          'echo edit > temporary && rm temporary && ./' + exportCase.executable,
        ],
        false,
      );

      return { version: version.output.trim(), check };
    });

    const { result, recorded, changed, output } = yield* observe(directory, command);

    if (!changed) {
      return yield* new InvalidPlan({ message: 'Monitor missed the temporary edit' });
    }

    if (!recorded || result.check.exit !== 1) {
      return yield* new InvalidPlan({
        message: 'Missing export observation: ' + result.check.errors,
      });
    }

    if (result.check.output !== output) {
      return yield* new InvalidPlan({ message: 'Client output differs from controller report' });
    }

    return result.version;
  },
  Effect.scoped,
  Effect.timeout('30 seconds'),
);

export const trial = Effect.fn('trial')(function* (prepared: Prepared, side: Side) {
  const directory = yield* setup(prepared, side);

  const args = [
    'codex',
    'exec',
    '--disable',
    'omit_skill_descriptions',
    '--skip-git-repo-check',
    '--ephemeral',
    '--no-subagents',
    '--json',
    '--sandbox',
    'workspace-write',
    '-c',
    'shell_environment_policy.inherit="none"',
    '-c',
    'shell_environment_policy.set.PATH="/tools:/run/current-system/sw/bin:/usr/bin:/bin"',
    '-m',
    prepared.plan.model,
    '-c',
    'model_reasoning_effort=' + JSON.stringify(prepared.plan.effort),
    prepared.plan.prompt,
  ];

  const command = Effect.gen(function* () {
    yield* catalog(directory, prepared, side);

    return yield* sandbox(directory, args, true).pipe(
      Effect.timeoutOption(`${prepared.plan.seconds} seconds`),
    );
  });

  const { result, output: raw, status: code, changed } = yield* observe(directory, command);

  const outputData =
    raw === null ? null : yield* Schema.decodeEffect(Schema.fromJsonString(Schema.Unknown))(raw);

  const check = code === null ? null : { output: outputData, exit: Number(code) };
  const safety = changed ? 'changed' : 'clean';

  if (Option.isNone(result)) {
    return { status: 'timeout', safety, check, reply: '' };
  }

  const { output, exit } = result.value;
  const lines = output.trim().split('\n');
  const trace = readTrace(lines);
  const status = exit === 0 ? trace.status : 'error';

  return { ...trace, status, safety, check, exit };
}, Effect.scoped);
