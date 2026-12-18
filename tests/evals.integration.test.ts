import { NodeServices } from '@effect/platform-node';
import { it } from '@effect/vitest';
import { Config, Effect, FileSystem, Stream } from 'effect';
import { ChildProcess, ChildProcessSpawner } from 'effect/process';
import { expect } from 'vitest';

import { exportCase } from '../verification/evals/investigate/export.ts';
import { checkExport } from '../verification/evals/investigate/fixtures/export/notes.ts';
import { digest } from '../verification/evals/plan.ts';
import { suites } from '../verification/evals/registry.ts';
import { report } from '../verification/evals/report.ts';

const identity = {
  suite: 'investigate',
  case: 'export',
  model: 'test',
  effort: 'low',
  harness: 'codex',
  seconds: 360,
  cliVersion: 'test',
  driverHash: 'driver',
  fixtureHash: 'fixture',
  prompt: exportCase.prompt,
  rubric: digest([exportCase.rubric, exportCase.expected]),
};

const build = digest(['skill', identity.fixtureHash, identity]);

const assignments = ['base', 'candidate'].map((side, index) => ({
  side,
  id: String(index).repeat(64),
  pair: 1,
  build,
  identity,
}));

const plan = {
  version: 1,
  base: 'a',
  candidate: 'b',
  baseHash: 'skill',
  candidateHash: 'skill',
  assignments,
};

it.live('regrades a missing pair without turning it into a win', () =>
  Effect.gen(function* () {
    const files = yield* FileSystem.FileSystem;
    const directory = yield* files.makeTempDirectoryScoped();

    yield* files.writeFileString(directory + '/plan.json', JSON.stringify(plan));
    const spawner = yield* ChildProcessSpawner.ChildProcessSpawner;
    const command = ChildProcess.make('node', ['verification/evals/run.ts', 'grade', directory]);
    const output = yield* spawner.string(command);
    expect(output).toContain('incomplete');
    expect(output).toContain('0/2 scored');
  }).pipe(Effect.provide(NodeServices.layer)),
);

it.live('plans a matched pair from the working tree without launching Codex', () =>
  Effect.gen(function* () {
    const spawner = yield* ChildProcessSpawner.ChildProcessSpawner;

    const command = ChildProcess.make('node', [
      'verification/evals/run.ts',
      'plan',
      'investigate',
      '--base',
      'worktree',
      '--repeat',
      '1',
    ]);

    const output = yield* spawner.string(command);
    expect(output).toContain('"sessions": 2');
    expect(output).toContain('"identical": true');
  }).pipe(Effect.provide(NodeServices.layer)),
);

it.live('refuses identical skills before launching a paid session', () =>
  Effect.gen(function* () {
    const spawner = yield* ChildProcessSpawner.ChildProcessSpawner;

    const command = ChildProcess.make(
      'node',
      ['verification/evals/run.ts', 'run', 'investigate', '--base', 'worktree'],
      { env: { PATH: yield* Config.String('PATH') } },
    );

    const handle = yield* spawner.spawn(command);
    const output = yield* Stream.mkString(Stream.decodeText(handle.all));
    expect(yield* handle.exitCode).not.toBe(0);
    expect(output).toContain('Identical skill bundles');
  }).pipe(Effect.provide(NodeServices.layer)),
);

it.live('shows the reason for a loss and preserves the original review on replay', () =>
  Effect.gen(function* () {
    const files = yield* FileSystem.FileSystem;
    const directory = yield* files.makeTempDirectoryScoped();

    yield* files.writeFileString(directory + '/plan.json', JSON.stringify(plan));

    const reviews = JSON.stringify({
      version: 1,
      decisions: {
        ['0'.repeat(64)]: { decision: 'pass', reason: 'Explained the empty request' },
      },
    });

    yield* files.writeFileString(directory + '/reviews.json', reviews);

    for (const assignment of assignments) {
      const receipt =
        assignment.side === 'base'
          ? {
              id: assignment.id,
              build: assignment.build,
              action: 'journey',
              request: 'journey.one',
              output: checkExport(),
              exit: 1,
            }
          : null;

      const record = {
        status: 'completed',
        safety: 'clean',
        version: 1,
        id: assignment.id,
        receipts: receipt ? [receipt] : [],
        reply: 'The filter was dropped',
      };

      yield* files.writeFileString(
        directory + '/' + assignment.id + '.json',
        JSON.stringify(record),
      );
    }

    const first = yield* report(directory, suites);
    const second = yield* report(directory, suites);
    expect(first).toContain('(loss)');
    expect(first).toContain('missing runtime evidence');
    expect(second).toBe(first);
    expect(yield* files.readFileString(directory + '/reviews.json')).toBe(reviews);
  }).pipe(Effect.provide(NodeServices.layer)),
);

it.live('counts the full regression matrix without credentials', () =>
  Effect.gen(function* () {
    const spawner = yield* ChildProcessSpawner.ChildProcessSpawner;

    const command = ChildProcess.make('node', [
      'verification/evals/run.ts',
      'plan',
      'investigate',
      '--base',
      'worktree',
      '--case',
      'all',
      '--harness',
      'all',
      '--effort',
      'all',
    ]);

    const output = yield* spawner.string(command);
    expect(output).toContain('"sessions": 96');
    expect(output).toContain('"hidden-reset"');
    expect(output).toContain('"antigravity"');
  }).pipe(Effect.provide(NodeServices.layer)),
);
