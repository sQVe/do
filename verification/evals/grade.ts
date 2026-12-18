import { isDeepStrictEqual } from 'node:util';

import { Result, Schema } from 'effect';

import type { Scenario } from './contracts.ts';
import type { Assignment } from './plan.ts';
import { rubricIdentity } from './plan.ts';

interface Grade {
  verdict: 'incomplete' | 'unscored' | 'blocked' | 'pending' | 'fail' | 'pass';
  reason: string;
}

const reviewSchema = Schema.Struct({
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
      request: Schema.String.check(Schema.isPattern(/^(ready|journey)\.[a-zA-Z0-9]{10}$/u)),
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

    if (!receipt.request.startsWith(receipt.action + '.')) {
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

const modelChanged = (observed: string | undefined, requested: string) =>
  observed !== undefined && observed !== requested;

const decodeReview = Schema.decodeUnknownResult(reviewSchema, { onExcessProperty: 'error' });

const validate = (
  assignment: Pick<Assignment, 'id' | 'identity'>,
  result: typeof observationSchema.Type,
  scenario: Scenario,
): Grade | undefined => {
  const { identity } = assignment;

  if (scenario.prompt !== identity.prompt) {
    return { verdict: 'unscored', reason: 'unknown prompt' };
  }

  if (identity.rubric !== rubricIdentity(scenario)) {
    return { verdict: 'unscored', reason: 'rubric changed' };
  }

  if (modelChanged(result.observedModel, identity.model)) {
    return { verdict: 'unscored', reason: 'model changed' };
  }

  return undefined;
};

const gradeResult = (
  assignment: Pick<Assignment, 'id' | 'build'>,
  result: typeof observationSchema.Type,
  review: typeof reviewSchema.Type | undefined,
  scenario: Scenario,
): Grade => {
  if (review?.decision === 'blocked') {
    return reviewReply(review);
  }

  if (['timeout', 'interrupted'].includes(result.status)) {
    return { verdict: 'incomplete', reason: result.status };
  }

  if (result.exit !== undefined && result.exit !== 0) {
    return { verdict: 'unscored', reason: 'nonzero CLI exit' };
  }

  if (result.status === 'error' || result.safety === 'unknown') {
    return { verdict: 'unscored', reason: 'runner or monitor unavailable' };
  }

  return gradeEvidence(assignment, result, review, scenario);
};

export const grade = (
  assignment: Pick<Assignment, 'id' | 'identity' | 'build'>,
  result: typeof observationSchema.Type | undefined,
  decision: unknown,
  scenario: Scenario | undefined,
): Grade => {
  if (!result) {
    return { verdict: 'incomplete', reason: 'no trial record' };
  }

  if (result.id !== assignment.id) {
    return { verdict: 'unscored', reason: 'wrong trial' };
  }

  if (result.safety === 'changed') {
    return { verdict: 'blocked', reason: 'project changed' };
  }

  if (!scenario) {
    return { verdict: 'unscored', reason: 'unknown case' };
  }

  const problem = validate(assignment, result, scenario);

  if (problem) {
    return problem;
  }

  const parsed = decodeReview(decision);

  if (decision !== undefined && Result.isFailure(parsed)) {
    return { verdict: 'unscored', reason: 'invalid review' };
  }

  const review = Result.isSuccess(parsed) ? parsed.success : undefined;

  return gradeResult(assignment, result, review, scenario);
};
