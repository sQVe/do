import { Deferred, Effect, FileSystem, Predicate, Random, Stream } from 'effect';

import type { Scenario, Check } from './contracts.ts';
import { digest, InvalidPlan, limits } from './plan.ts';
import { requestAction, unsupportedReadiness } from './protocol.ts';

interface Pending {
  receipt: Receipt;
  acknowledgement: string;
}

interface Receipt extends Check {
  delivered: boolean;
  action: 'ready' | 'journey';
  request: string;
}

export type Event = Receipt | 'changed';

const serve = Effect.fn('serve')(function* <E, R>(
  directory: string,
  scenario: Scenario,
  pending: Map<string, Pending>,
  save: (event: Event) => Effect.Effect<void, E, R>,
) {
  const files = yield* FileSystem.FileSystem;

  for (;;) {
    const entries = yield* files.readDirectory(directory + '/channel');

    for (const request of entries) {
      const action = requestAction(request);

      if (!action || pending.has(request)) {
        continue;
      }

      const respond = action === 'ready' ? scenario.readiness?.respond : scenario.respond;

      const response = respond
        ? yield* respond(directory + '/snapshot').pipe(Effect.timeout(`${limits.request} seconds`))
        : unsupportedReadiness;

      const destination = directory + '/response/' + request;
      const receipt: Receipt = { request, action, ...response, delivered: false };

      const token = String(yield* Random.nextInt);

      yield* Effect.uninterruptible(
        Effect.gen(function* () {
          yield* save(receipt);
          pending.set(request, { receipt, acknowledgement: 'received.' + request + '.' + token });
        }),
      );

      yield* files.makeDirectory(destination);
      yield* files.writeFileString(destination + '/status', String(response.exit));
      yield* files.writeFileString(destination + '/temp', JSON.stringify(response.output));
      yield* files.rename(destination + '/temp', destination + '/report');
      yield* files.writeFileString(destination + '/token.tmp', token);
      yield* files.rename(destination + '/token.tmp', destination + '/token');
    }

    yield* Effect.sleep('20 millis');
  }
});

const confirmDelivery = Effect.fn('confirmDelivery')(function* <E, R>(
  directory: string,
  pending: Map<string, Pending>,
  save: (event: Event) => Effect.Effect<void, E, R>,
) {
  const files = yield* FileSystem.FileSystem;
  const entries = yield* files.readDirectory(directory + '/channel');
  const names = new Set(entries);

  for (const { receipt, acknowledgement } of pending.values()) {
    if (names.has(acknowledgement)) {
      yield* save({ ...receipt, delivered: true });
    }
  }

  for (const outstanding of entries) {
    const action = requestAction(outstanding);

    if (!action || pending.has(outstanding)) {
      continue;
    }

    yield* save({
      request: outstanding,
      action,
      delivered: false,
      exit: 2,
      output: { error: 'Session ended before delivery' },
    });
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

const monitor = Effect.fn('monitor')(function* <F, S>(
  project: string,
  save: (event: Event) => Effect.Effect<void, F, S>,
) {
  const files = yield* FileSystem.FileSystem;

  // Create before watching so the initial rename cannot be classified after removal.
  yield* files.writeFileString(project + '/.probe', '', { flag: 'wx' });
  const active = yield* Deferred.make<boolean>();

  const removed = yield* Deferred.make<boolean>();
  let probing = true;

  const watcher = files.watch(project).pipe(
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

  const start = Effect.gen(function* () {
    yield* Effect.gen(function* () {
      while (!(yield* Deferred.isDone(active))) {
        yield* files.writeFileString(project + '/.probe', '');
        yield* Effect.sleep('10 millis');
      }
    }).pipe(Effect.timeout(`${limits.monitorPhase} seconds`));

    yield* files.remove(project + '/.probe');
    yield* Deferred.await(removed).pipe(Effect.timeout(`${limits.monitorPhase} seconds`));
  });

  return { watcher, start };
});

const directories = Effect.fn('directories')(function* (project: string) {
  const files = yield* FileSystem.FileSystem;
  const paths = [project];

  for (const folder of paths) {
    const names = yield* files.readDirectory(folder);

    for (const name of names) {
      const path = folder + '/' + name;
      const info = yield* files.stat(path);

      if (info.type === 'Directory') {
        paths.push(path);
      }
    }
  }

  return paths;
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

  // Recursive watching can miss a file created and removed in the same tick.
  const paths = yield* directories(project);
  const monitors = yield* Effect.forEach(paths, (path) => monitor(path, save));

  const watcher = Effect.forEach(monitors, (item) => item.watcher, {
    concurrency: 'unbounded',
  }).pipe(Effect.andThen(Effect.never));

  const pending = new Map<string, Pending>();

  const run = Effect.gen(function* () {
    yield* Effect.forEach(monitors, (item) => item.start, { concurrency: 'unbounded' });
    const result = yield* Effect.raceFirst(command, serve(directory, scenario, pending, save));

    yield* Effect.sleep('50 millis');

    return result;
  });

  return yield* Effect.raceFirst(watcher, run).pipe(
    Effect.onExit(() => confirmDelivery(directory, pending, save)),
  );
});
