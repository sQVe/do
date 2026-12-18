import { NodeServices } from '@effect/platform-node';
import { it } from '@effect/vitest';
import { Effect, FileSystem, Stream } from 'effect';
import { ChildProcess, ChildProcessSpawner } from 'effect/process';
import { expect } from 'vitest';

import { observe } from '../verification/evals/controller.ts';

it.live('records a fresh export and catches a reverted edit before cleanup', () =>
  Effect.gen(function* () {
    const files = yield* FileSystem.FileSystem;
    const directory = yield* files.makeTempDirectoryScoped();
    const project = directory + '/project';
    yield* files.makeDirectory(project);
    yield* files.writeFileString(project + '/notes.ts', 'original');

    const command = Effect.gen(function* () {
      yield* files.writeFileString(project + '/notes.ts', 'edit');
      yield* files.writeFileString(project + '/notes.ts', 'original');
      yield* files.symlink(directory + '/response', directory + '/channel/response');
      const spawner = yield* ChildProcessSpawner.ChildProcessSpawner;

      const check = ChildProcess.make(
        'sh',
        ['verification/evals/investigate/fixtures/export/check-export'],
        { extendEnv: true, env: { EXPORT_CHANNEL: directory + '/channel' } },
      );

      const handle = yield* spawner.spawn(check);
      const report = yield* Stream.mkString(Stream.decodeText(handle.stdout));

      return { exit: yield* handle.exitCode, report };
    });

    const observed = yield* observe(directory, command);
    expect(observed.result.exit).toBe(1);
    expect(observed.changed).toBe(true);
    expect(observed.result.report).toContain('Archive');
    expect(observed.recorded).toBe(true);
  }).pipe(Effect.provide(NodeServices.layer)),
);
