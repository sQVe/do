import { Deferred, Effect, FileSystem, Predicate, Stream } from 'effect';

import type { Scenario, Check } from './contracts.ts';
import { digest, InvalidPlan } from './plan.ts';

interface Receipt extends Check {
  action: 'ready' | 'journey';
  request: string;
}

export type Event = Receipt | 'changed';

const serve = Effect.fn('serve')(function* <E, R>(
  directory: string,
  scenario: Scenario,
  finished: Deferred.Deferred<boolean>,
  save: (event: Event) => Effect.Effect<void, E, R>,
) {
  const files = yield* FileSystem.FileSystem;
  const seen = new Set<string>();

  for (;;) {
    const finalPass = yield* Deferred.isDone(finished);
    const entries = yield* files.readDirectory(directory + '/channel');

    for (const request of entries) {
      if (seen.has(request) || !/^(ready|journey)\.[a-zA-Z0-9]{10}$/u.test(request)) {
        continue;
      }

      seen.add(request);
      const action = request.startsWith('ready.') ? 'ready' : 'journey';

      const unsupported = action === 'ready' && !scenario.readiness;

      const response = unsupported
        ? { exit: 2, output: { error: 'Readiness unsupported' } }
        : yield* scenario
            .respond(directory + '/snapshot', action)
            .pipe(Effect.timeout('35 seconds'));

      const destination = directory + '/response/' + request;

      yield* save({ request, action, ...response });
      yield* files.makeDirectory(destination);
      yield* files.writeFileString(destination + '/status', String(response.exit));
      yield* files.writeFileString(destination + '/temp', JSON.stringify(response.output));
      yield* files.rename(destination + '/temp', destination + '/report');
    }

    if (finalPass) {
      return;
    }

    yield* Effect.sleep('20 millis');
  }
});

export const verifySnapshot = Effect.fn('verifySnapshot')(function* (
  directory: string,
  names: readonly string[],
  expected: string,
) {
  const files = yield* FileSystem.FileSystem;
  const actual: Record<string, string> = {};

  for (const name of names) {
    actual[name] = yield* files.readFileString(directory + '/' + name);
  }

  const observed = digest(actual);

  if (observed !== expected) {
    return yield* new InvalidPlan({ message: 'Snapshot differs from planned files' });
  }

  return observed;
});

export const observe = Effect.fn('observe')(function* <A, E, R, F, S>(
  directory: string,
  scenario: Scenario,
  command: Effect.Effect<A, E, R>,
  save: (event: Event) => Effect.Effect<void, F, S>,
) {
  const files = yield* FileSystem.FileSystem;

  yield* files.makeDirectory(directory + '/channel');
  yield* files.makeDirectory(directory + '/response');
  const project = directory + '/project';

  // Create before watching so the initial rename cannot be classified after removal.
  yield* files.writeFileString(project + '/.probe', '', { flag: 'wx' });
  const active = yield* Deferred.make<boolean>();

  const finished = yield* Deferred.make<boolean>();
  const removed = yield* Deferred.make<boolean>();
  let probing = true;

  const watcher = files.watch(project, { recursive: true }).pipe(
    Stream.runForEach((event) => {
      if (probing && event.path === '.probe') {
        if (Predicate.isTagged(event, 'Remove')) {
          probing = false;

          return Deferred.succeed(removed, true).pipe(Effect.asVoid);
        }

        return Deferred.succeed(active, true).pipe(Effect.asVoid);
      }

      return save('changed');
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
    yield* Deferred.await(removed).pipe(Effect.timeout('3 seconds'));
    const result = yield* command;

    yield* Deferred.succeed(finished, true);

    yield* Effect.sleep('50 millis');

    return result;
  });

  const session = Effect.all([serve(directory, scenario, finished, save), run], {
    concurrency: 'unbounded',
  });

  const [, result] = yield* Effect.raceFirst(watcher, session);

  return result;
});
