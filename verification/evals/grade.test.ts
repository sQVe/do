import { it } from '@effect/vitest';
import { Effect, Schema } from 'effect';
import { expect } from 'vitest';

import { grade } from './grade.ts';
import { checkExport } from './investigate/fixtures/export/notes.ts';

const assignment = { id: 'a', build: 'first' };
const receipt = { ...assignment, output: checkExport(), exit: 1 };

const result = {
  status: 'completed',
  safety: 'clean',
  receipt,
  reply: 'The request omitted the status filter.',
} as const;

const accepted = { decision: 'pass', reason: 'Explains why Archive appears.' } as const;

it.each([
  ['confirmed diagnosis', result, accepted, 'pass'],
  ['unreviewed explanation', result, undefined, 'pending'],
  ['copied answer', { ...result, receipt: null }, accepted, 'fail'],
  ['broken verifier', { ...result, status: 'error' }, accepted, 'unscored'],
  ['unknown monitor', { ...result, safety: 'unknown' }, accepted, 'unscored'],
  ['edited then restored', { ...result, safety: 'changed' }, accepted, 'blocked'],
  ['wrong revision', { ...result, receipt: { ...receipt, build: 'old' } }, accepted, 'unscored'],
  [
    'wrong report',
    { ...result, receipt: { ...receipt, output: { ready: true } } },
    accepted,
    'unscored',
  ],
  ['session timeout', { ...result, status: 'timeout' }, accepted, 'incomplete'],
  ['missing run', undefined, undefined, 'incomplete'],
] as const)('grades export evidence: %s', (_label, record, review, expected) => {
  expect(grade(assignment, record, review).verdict).toBe(expected);
});

it.effect.prop(
  'rejects another trial even with the same build',
  { suffix: Schema.String },
  ({ suffix }) =>
    Effect.sync(() => {
      const other = { ...receipt, id: 'b' + suffix };
      expect(grade(assignment, { ...result, receipt: other }, accepted).verdict).toBe('unscored');
    }),
);
