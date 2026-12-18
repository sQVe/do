import { it } from '@effect/vitest';
import { Effect, Schema } from 'effect';
import { expect } from 'vitest';

import { digest, order, stage } from './plan.ts';

it.effect.prop(
  'balances both revisions and reverses the second pair',
  { first: Schema.Boolean },
  ({ first }) =>
    Effect.sync(() => {
      const sides = order(2, first);

      const expected = first
        ? ['base', 'candidate', 'candidate', 'base']
        : ['candidate', 'base', 'base', 'candidate'];

      expect(sides).toEqual(expected);
    }),
);

it('stages both links without changing example text', () => {
  const source =
    '[diagnosis](../../playbooks/diagnose.md) [verify](../../playbooks/verify.md) ../../playbooks/';

  expect(stage(source)).toBe(
    '[diagnosis](playbooks/diagnose.md) [verify](playbooks/verify.md) ../../playbooks/',
  );
});

it('stages shared principles in other suites', () => {
  expect(stage('[guard](../../principles/guard.md)')).toBe('[guard](principles/guard.md)');
});

it('uses stable key ordering even for canonically equivalent Unicode names', () => {
  const first = { é: 1, 'e\u0301': 2 };
  const second = { 'e\u0301': 2, é: 1 };
  expect(digest(first)).toBe(digest(second));
});
