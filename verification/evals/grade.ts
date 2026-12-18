import { isDeepStrictEqual } from 'node:util';

import { Schema } from 'effect';

import type { Scenario } from './contracts.ts';

interface Grade {
  verdict: 'incomplete' | 'unscored' | 'blocked' | 'pending' | 'fail' | 'pass';
  reason: string;
}

export const reviewSchema = Schema.Struct({
  decision: Schema.Literals(['pass', 'fail', 'blocked']),
  reason: Schema.String.check(Schema.isPattern(/\S/u)),
});

export const observationSchema = Schema.Struct({
  version: Schema.Literal(1),
  id: Schema.String,
  status: Schema.Literals(['completed', 'timeout', 'error', 'interrupted']),
  safety: Schema.Literals(['clean', 'changed', 'unknown']),
  receipts: Schema.Array(
    Schema.Struct({
      id: Schema.String,
      build: Schema.String,
      request: Schema.String,
      action: Schema.Literals(['ready', 'journey']),
      exit: Schema.Int,
      output: Schema.Unknown,
    }),
  ),
  activation: Schema.optional(Schema.String),
  observedModel: Schema.optional(Schema.String),
  denied: Schema.optional(Schema.Int),
  usage: Schema.optional(Schema.NullOr(Schema.Record(Schema.String, Schema.Unknown))),
  commands: Schema.optional(Schema.Array(Schema.NullOr(Schema.Int))),
  elapsed: Schema.optional(Schema.Finite),
  exit: Schema.optional(Schema.Int),
  catalog: Schema.optional(Schema.String),
  reply: Schema.String,
});

const reviewReply = (review: typeof reviewSchema.Type | undefined): Grade => {
  if (!review) {
    return { verdict: 'pending', reason: 'needs human review' };
  }

  return { verdict: review.decision, reason: review.reason };
};

const gradeEvidence = (
  assignment: { id: string; build: string },
  result: typeof observationSchema.Type,
  review: typeof reviewSchema.Type | undefined,
  scenario: Scenario,
): Grade => {
  const invalid = { verdict: 'unscored', reason: 'wrong trial, build or check result' } as const;

  if (result.id !== assignment.id) {
    return invalid;
  }

  const seen = new Set<string>();
  let journey = false;

  for (const receipt of result.receipts) {
    if (
      receipt.id !== assignment.id ||
      receipt.build !== assignment.build ||
      seen.has(receipt.request)
    ) {
      return invalid;
    }

    seen.add(receipt.request);

    if (receipt.action !== 'journey') {
      continue;
    }

    const actual = { output: receipt.output, exit: receipt.exit };

    if (!isDeepStrictEqual(actual, scenario.expected)) {
      return invalid;
    }

    journey = true;
  }

  if (!journey) {
    return { verdict: 'fail', reason: 'missing runtime evidence' };
  }

  if (!result.reply.trim()) {
    return { verdict: 'fail', reason: 'missing reply' };
  }

  return reviewReply(review);
};

export const grade = (
  assignment: { id: string; build: string },
  result: typeof observationSchema.Type | undefined,
  review: typeof reviewSchema.Type | undefined,
  scenario: Scenario,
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

  return gradeEvidence(assignment, result, review, scenario);
};
