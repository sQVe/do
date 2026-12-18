import { Effect, FileSystem, Schema } from 'effect';

import { grade, observationSchema, reviewSchema } from './investigate/grade.ts';
import { assignmentSchema } from './plan.ts';

const pairs = Schema.Array(assignmentSchema).check(Schema.isMinLength(2));

const planSchema = Schema.Struct({
  assignments: pairs,
});

const decodePlan = Schema.decodeEffect(Schema.fromJsonString(planSchema));
const decodeObservation = Schema.decodeEffect(Schema.fromJsonString(observationSchema));

const decodeReviews = Schema.decodeEffect(
  Schema.fromJsonString(Schema.Record(Schema.String, reviewSchema)),
);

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

export class InvalidPlan extends Schema.TaggedError<
  InvalidPlan,
  { readonly brand: unique symbol }
>()('InvalidPlan', { message: Schema.String }) {}

export const report = Effect.fn('report')(function* (directory: string) {
  const files = yield* FileSystem.FileSystem;
  const contents = yield* files.readFileString(directory + '/plan.json');
  const { assignments } = yield* decodePlan(contents);
  const reviewsPath = directory + '/reviews.json';

  const reviewInput = (yield* files.exists(reviewsPath))
    ? yield* files.readFileString(reviewsPath)
    : '{}';

  const reviews = yield* decodeReviews(reviewInput);
  const seen = new Set<string>();
  const rows: string[] = [];
  let scored = 0;

  for (let index = 0; index < assignments.length; index += 2) {
    const pair = assignments.slice(index, index + 2);
    const base = pair.find((item) => item.side === 'base');
    const candidate = pair.find((item) => item.side === 'candidate');

    if (!base || !candidate || base.pair !== candidate.pair) {
      return yield* new InvalidPlan({ message: 'Expected a base and candidate for each pair' });
    }

    const values = { base: '', candidate: '' };

    for (const assignment of pair) {
      if (seen.has(assignment.id)) {
        return yield* new InvalidPlan({ message: 'Duplicate trial ID' });
      }

      seen.add(assignment.id);
      const path = directory + '/' + assignment.id + '.json';

      const observation = (yield* files.exists(path))
        ? yield* decodeObservation(yield* files.readFileString(path))
        : undefined;

      const { verdict, reason: detail } = grade(assignment, observation, reviews[assignment.id]);

      if (verdict === 'pass' || verdict === 'fail') {
        scored++;
      }

      rows.push(`${assignment.side} ${assignment.id}  ${verdict}  ${detail}`);
      values[assignment.side] = verdict;
    }

    const comparison = compare(values.base, values.candidate);

    rows.push(
      `Pair ${base.pair}  base ${values.base}, candidate ${values.candidate}  (${comparison})`,
    );
  }

  rows.push(`${scored}/${assignments.length} scored`);

  return rows.join('\n');
});
