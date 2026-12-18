import { Effect, FileSystem, Result, Schema } from 'effect';

import type { Suite } from './contracts.ts';
import { grade, observationSchema, reviewSchema } from './grade.ts';
import { assignmentSchema, digest, InvalidPlan } from './plan.ts';
import type { Assignment } from './plan.ts';

const strict = { onExcessProperty: 'error' } as const;

const header = Schema.Struct({
  version: Schema.Literal(1),
  base: Schema.String,
  candidate: Schema.String,
  baseHash: Schema.String,
  candidateHash: Schema.String,
  assignments: Schema.Array(Schema.Unknown),
});

const decodePlan = Schema.decodeEffect(Schema.fromJsonString(header), strict);
const decodeAssignment = Schema.decodeUnknownResult(assignmentSchema, strict);
const decodeTrial = Schema.decodeResult(Schema.fromJsonString(observationSchema), strict);

const reviewsSchema = Schema.Struct({
  version: Schema.Literal(1),
  decisions: Schema.Record(Schema.String, Schema.Unknown),
});

const decodeReviews = Schema.decodeResult(Schema.fromJsonString(reviewsSchema), strict);
const decodeReview = Schema.decodeUnknownResult(reviewSchema, strict);

const compare = (base: string, candidate: string): string => {
  const grades = new Set([base, candidate]);

  for (const status of ['blocked', 'incomplete', 'unscored', 'pending']) {
    if (grades.has(status)) {
      return status;
    }
  }

  if (base === candidate) {
    return 'both ' + base;
  }

  return candidate === 'pass' ? 'win' : 'loss';
};

const readReviews = Effect.fn('readReviews')(function* (path: string) {
  const files = yield* FileSystem.FileSystem;

  if (!(yield* files.exists(path))) {
    return { decisions: {}, notice: '' };
  }

  const input = yield* files.readFileString(path);
  const parsed = decodeReviews(input);

  if (Result.isFailure(parsed)) {
    return { decisions: {}, notice: 'Cannot read reviews. Check version 1 and the review schema.' };
  }

  return { decisions: parsed.success.decisions, notice: '' };
});

const modelChanged = (observed: string | undefined, requested: string) =>
  observed !== undefined && observed !== requested;

const describe = (observation: typeof observationSchema.Type) => {
  const {
    safety,
    status,
    receipts,
    catalog = 'unknown',
    activation = 'unknown',
    denied = 'unknown',
  } = observation;

  return `safety ${safety}, checks ${receipts.length}, status ${status}, catalog ${catalog}, activation ${activation}, denied ${denied}`;
};

const assess = Effect.fn('assess')(function* (
  path: string,
  assignment: Assignment,
  suites: readonly Suite[],
  decision: unknown,
) {
  const files = yield* FileSystem.FileSystem;
  const attempted = yield* files.exists(path);

  if (!attempted) {
    return { verdict: 'incomplete', reason: 'no trial record', attempted };
  }

  const raw = yield* files.readFileString(path);
  const decoded = decodeTrial(raw);

  if (Result.isFailure(decoded)) {
    return { verdict: 'unscored', reason: 'invalid trial. Check version 1 and fields', attempted };
  }

  const observation = decoded.success;
  const { identity } = assignment;
  const suite = suites.find((item) => item.name === identity.suite);
  const scenario = suite?.cases.find((item) => item.name === identity.case);

  const info = describe(observation);

  if (observation.safety === 'changed') {
    return { verdict: 'blocked', reason: info, attempted };
  }

  if (!scenario || scenario.prompt !== identity.prompt) {
    return { verdict: 'unscored', reason: 'unknown case or prompt', attempted };
  }

  if (identity.rubric !== digest([scenario.rubric, scenario.expected])) {
    return { verdict: 'unscored', reason: 'rubric changed', attempted };
  }

  if (modelChanged(observation.observedModel, identity.model)) {
    return { verdict: 'unscored', reason: 'model changed', attempted };
  }

  const review = decodeReview(decision);

  if (decision !== undefined && Result.isFailure(review)) {
    return { verdict: 'unscored', reason: 'invalid review', attempted };
  }

  const human = Result.isSuccess(review) ? review.success : undefined;
  const assessment = grade(assignment, observation, human, scenario);

  return { verdict: assessment.verdict, reason: assessment.reason + ' | ' + info, attempted };
});

const groupPairs = (plan: typeof header.Type, rows: string[]) => {
  const pairs = new Map<number, Assignment[]>();
  const seen = new Set<string>();
  const duplicates = new Set<string>();

  for (const entry of plan.assignments) {
    const parsed = decodeAssignment(entry);

    if (Result.isFailure(parsed)) {
      rows.push('Invalid assignment. Check plan fields.');

      continue;
    }

    const assignment = parsed.success;

    if (seen.has(assignment.id)) {
      duplicates.add(assignment.id);
    }

    seen.add(assignment.id);
    const pair = pairs.get(assignment.pair) ?? [];

    pair.push(assignment);
    pairs.set(assignment.pair, pair);
  }

  return { pairs, duplicates };
};

const scoredVerdict = (verdict: string) => verdict === 'pass' || verdict === 'fail';

const matchPair = (base: Assignment, candidate: Assignment) =>
  digest(base.identity) === digest(candidate.identity);

const completePair = (pair: Assignment[]) => {
  const base = pair.find((item) => item.side === 'base');
  const candidate = pair.find((item) => item.side === 'candidate');

  if (!base || !candidate || pair.length !== 2) {
    return undefined;
  }

  return { base, candidate };
};

const canCompare = (pair: ReturnType<typeof completePair>, valid: boolean) =>
  pair !== undefined && valid && matchPair(pair.base, pair.candidate);

export const report = Effect.fn('report')(function* (directory: string, suites: readonly Suite[]) {
  const files = yield* FileSystem.FileSystem;
  const contents = yield* files.readFileString(directory + '/plan.json');
  const plan = yield* decodePlan(contents);

  if (plan.assignments.length === 0) {
    return yield* new InvalidPlan({ message: 'Empty plan' });
  }

  const reviews = yield* readReviews(directory + '/reviews.json');
  const rows: string[] = [];

  if (reviews.notice) {
    rows.push(reviews.notice);
  }

  const { pairs, duplicates } = groupPairs(plan, rows);
  let scored = 0;
  let attempted = 0;
  let comparable = 0;

  for (const [number, pair] of pairs) {
    const matched = completePair(pair);

    const valid = pair.every((item) => {
      const hash = item.side === 'base' ? plan.baseHash : plan.candidateHash;

      return (
        !duplicates.has(item.id) &&
        item.build === digest([hash, item.identity.fixtureHash, item.identity])
      );
    });

    const comparableIdentity = canCompare(matched, valid);
    const values = { base: '', candidate: '' };

    for (const assignment of pair) {
      const path = directory + '/' + assignment.id + '.json';
      const outcome = yield* assess(path, assignment, suites, reviews.decisions[assignment.id]);

      if (outcome.attempted) {
        attempted++;
      }

      if (comparableIdentity && scoredVerdict(outcome.verdict)) {
        scored++;
      }

      rows.push(`${assignment.side} ${assignment.id}  ${outcome.verdict}  ${outcome.reason}`);
      values[assignment.side] = outcome.verdict;
    }

    if (!matched) {
      rows.push('Incomplete pair ' + String(number));

      continue;
    }

    const { base } = matched;

    if (!comparableIdentity) {
      rows.push('Unscored pair ' + String(number) + ' mismatched identities');

      continue;
    }

    const comparison = compare(values.base, values.candidate);

    if (['win', 'loss', 'both pass', 'both fail'].includes(comparison)) {
      comparable++;
    }

    const { harness, case: name, model, effort } = base.identity;

    rows.push(
      `Pair ${number} ${harness}/${model}/${effort} ${name}  base ${values.base}, candidate ${values.candidate}  (${comparison})`,
    );
  }

  rows.push(
    `${attempted} attempted, ${scored}/${plan.assignments.length} scored, ${comparable} comparable pairs`,
  );

  return rows.join('\n');
});
