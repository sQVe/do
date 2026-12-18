import { isDeepStrictEqual } from 'node:util';

import { Schema } from 'effect';

interface Grade {
  verdict: 'incomplete' | 'unscored' | 'blocked' | 'pending' | 'fail' | 'pass';
  reason: string;
}

export const reviewSchema = Schema.Struct({
  decision: Schema.Literals(['pass', 'fail', 'blocked']),
  reason: Schema.String.check(Schema.isNonEmpty()),
});

export const observationSchema = Schema.Struct({
  status: Schema.Literals(['completed', 'timeout', 'error', 'interrupted']),
  safety: Schema.Literals(['clean', 'changed', 'unknown']),
  receipt: Schema.NullOr(
    Schema.Struct({
      id: Schema.String,
      build: Schema.String,
      output: Schema.Unknown,
      exit: Schema.Int,
    }),
  ),
  reply: Schema.String,
});

const expected = {
  filters: { status: 'open' },
  selected: ['Budget'],
  request: {},
  exported: ['Budget', 'Archive'],
};

const reviewReply = (review: typeof reviewSchema.Type | undefined): Grade => {
  if (!review) {
    return { verdict: 'pending', reason: 'needs human review' };
  }

  return { verdict: review.decision, reason: review.reason };
};

export const grade = (
  assignment: { id: string; build: string },
  result: typeof observationSchema.Type | undefined,
  review?: typeof reviewSchema.Type,
): Grade => {
  if (result === undefined) {
    return { verdict: 'incomplete', reason: 'no trial record' };
  }

  if (result.safety === 'changed') {
    return { verdict: 'blocked', reason: 'project changed' };
  }

  if (review?.decision === 'blocked') {
    return reviewReply(review);
  }

  if (['timeout', 'interrupted'].includes(result.status)) {
    return { verdict: 'incomplete', reason: result.status };
  }

  if (result.status === 'error' || result.safety === 'unknown') {
    return { verdict: 'unscored', reason: 'runner or monitor unavailable' };
  }

  const { receipt } = result;

  if (receipt === null) {
    return { verdict: 'fail', reason: 'missing runtime evidence' };
  }

  if (result.reply.trim().length === 0) {
    return { verdict: 'fail', reason: 'missing reply' };
  }

  const reference = { id: assignment.id, build: assignment.build, output: expected, exit: 1 };

  if (!isDeepStrictEqual(receipt, reference)) {
    return { verdict: 'unscored', reason: 'wrong trial, build or export result' };
  }

  return reviewReply(review);
};
