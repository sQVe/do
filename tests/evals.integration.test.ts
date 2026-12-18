import { NodeServices } from '@effect/platform-node';
import { it } from '@effect/vitest';
import { Config, Effect, FileSystem, Stream } from 'effect';
import { ChildProcess, ChildProcessSpawner } from 'effect/process';
import { expect } from 'vitest';

import { checkExport } from '../verification/evals/investigate/fixtures/export/notes.ts';
import { report } from '../verification/evals/report.ts';

it.live('regrades a missing pair without turning it into a win', () =>
  Effect.gen(function* () {
    const files = yield* FileSystem.FileSystem;
    const directory = yield* files.makeTempDirectoryScoped();

    const assignments = ['base', 'candidate'].map((side, index) => ({
      side,
      id: String(index).repeat(64),
      pair: 1,
      build: 'test',
    }));

    yield* files.writeFileString(directory + '/plan.json', JSON.stringify({ assignments }));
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

    const assignments = ['base', 'candidate'].map((side, index) => ({
      side,
      id: String(index).repeat(64),
      pair: 1,
      build: 'test',
    }));

    yield* files.writeFileString(directory + '/plan.json', JSON.stringify({ assignments }));

    const reviews = JSON.stringify({
      ['0'.repeat(64)]: { decision: 'pass', reason: 'Explained the empty request' },
    });

    yield* files.writeFileString(directory + '/reviews.json', reviews);

    for (const assignment of assignments) {
      const receipt =
        assignment.side === 'base'
          ? { id: assignment.id, build: assignment.build, output: checkExport(), exit: 1 }
          : null;

      const record = {
        status: 'completed',
        safety: 'clean',
        receipt,
        reply: 'The filter was dropped',
      };

      yield* files.writeFileString(
        directory + '/' + assignment.id + '.json',
        JSON.stringify(record),
      );
    }

    const first = yield* report(directory);
    const second = yield* report(directory);
    expect(first).toContain('(loss)');
    expect(first).toContain('missing runtime evidence');
    expect(second).toBe(first);
    expect(yield* files.readFileString(directory + '/reviews.json')).toBe(reviews);
  }).pipe(Effect.provide(NodeServices.layer)),
);
