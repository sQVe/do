import { Deferred, Effect, FileSystem, Stream } from 'effect';

import { checkExport } from './investigate/fixtures/export/notes.ts';

const waitForRequest = Effect.fn('waitForRequest')(function* (directory: string) {
  const files = yield* FileSystem.FileSystem;

  let entries = yield* files.readDirectory(directory + '/channel');

  while (!entries.includes('requested')) {
    yield* Effect.sleep('20 millis');
    entries = yield* files.readDirectory(directory + '/channel');
  }

  const output = checkExport();
  const report = JSON.stringify(output);
  const exit = output.selected.join(',') === output.exported.join(',') ? 0 : 1;

  yield* files.writeFileString(directory + '/response/status', String(exit));

  yield* files.writeFileString(directory + '/response/temp', report);
  yield* files.rename(directory + '/response/temp', directory + '/response/report');

  return yield* Effect.never;
});

export const observe = Effect.fn('observe')(function* <A, E, R>(
  directory: string,
  command: Effect.Effect<A, E, R>,
) {
  const files = yield* FileSystem.FileSystem;

  yield* files.makeDirectory(directory + '/channel');
  yield* files.makeDirectory(directory + '/response');
  const project = directory + '/project';
  const active = yield* Deferred.make<boolean>();
  const changed = yield* Deferred.make<boolean>();

  const watcher = files.watch(project, { recursive: true }).pipe(
    Stream.runForEach((event) => {
      const target = event.path === '.probe' ? active : changed;

      return Deferred.succeed(target, true);
    }),
    Effect.andThen(Effect.never),
  );

  const run = Effect.gen(function* () {
    yield* Effect.gen(function* () {
      while (!(yield* Deferred.isDone(active))) {
        yield* files.writeFileString(project + '/.probe', '');
        yield* Effect.sleep('10 millis');
      }
    }).pipe(Effect.timeout('3 seconds'));

    yield* files.remove(project + '/.probe');
    const result = yield* command;

    yield* Effect.sleep('50 millis');
    const recorded = yield* files.exists(directory + '/response/report');

    const output = recorded ? yield* files.readFileString(directory + '/response/report') : null;
    const status = recorded ? yield* files.readFileString(directory + '/response/status') : null;

    return { result, recorded, output, status, changed: yield* Deferred.isDone(changed) };
  });

  return yield* Effect.raceFirst(watcher, Effect.raceFirst(waitForRequest(directory), run));
});
