import { NodeServices } from '@effect/platform-node';
import { it } from '@effect/vitest';
import { Effect, FileSystem } from 'effect';
import { expect } from 'vitest';

import { suites } from './registry.ts';
import { compare, report } from './report.ts';

it.live('replays frozen v2 evidence and rejects the changed answer', () =>
  Effect.gen(function* () {
    const files = yield* FileSystem.FileSystem;
    const directory = import.meta.dirname + '/fixtures/v2';
    const expected = yield* files.readFileString(directory + '/report.txt');
    const actual = yield* report(directory, suites);
    expect(actual + '\n').toBe(expected);
  }).pipe(Effect.provide(NodeServices.layer)),
);

const blockers = ['blocked', 'incomplete', 'unscored', 'pending'] as const;
const verdicts = [...blockers, 'fail', 'pass'] as const;

const labels = new Map([
  ['pass/pass', 'both pass'],
  ['pass/fail', 'loss'],
  ['fail/pass', 'win'],
  ['fail/fail', 'both fail'],
]);

for (const base of verdicts) {
  for (const candidate of verdicts) {
    it('compares ' + base + ' with ' + candidate, () => {
      const result = compare(base, candidate);
      const blocker = blockers.find((status) => status === base || status === candidate);
      const label = blocker ?? labels.get(base + '/' + candidate);

      expect(result).toEqual({ label, comparable: blocker === undefined });
    });
  }
}
