import { createHash } from 'node:crypto';

import { Schema } from 'effect';

const sideSchema = Schema.Literals(['base', 'candidate']);

export type Side = typeof sideSchema.Type;

const identitySchema = Schema.Struct({
  suite: Schema.String,
  case: Schema.String,
  harness: Schema.String,
  model: Schema.String,
  effort: Schema.String,
  seconds: Schema.Int,
  prompt: Schema.String,
  driverHash: Schema.String,
  fixtureHash: Schema.String,
  rubric: Schema.String,
  cliVersion: Schema.String,
});

export const assignmentSchema = Schema.Struct({
  id: Schema.String.check(Schema.isPattern(/^[a-f0-9]{64}$/)),
  build: Schema.String,
  side: sideSchema,
  pair: Schema.Int,
  identity: identitySchema,
});

export type Assignment = typeof assignmentSchema.Type;

export const planSchema = Schema.Struct({
  version: Schema.Literal(1),
  base: Schema.String,
  candidate: Schema.String,
  baseHash: Schema.String,
  candidateHash: Schema.String,
  assignments: Schema.Array(assignmentSchema),
});

export class InvalidPlan extends Schema.TaggedError<
  InvalidPlan,
  { readonly brand: unique symbol }
>()('InvalidPlan', { message: Schema.String }) {}

export const order = (repeat: number, first: boolean): Side[] => {
  const sides: Side[] = [];

  for (let pair = 0; pair < repeat; pair++) {
    if ((pair % 2 === 0) === first) {
      sides.push('base', 'candidate');
    } else {
      sides.push('candidate', 'base');
    }
  }

  return sides;
};

export const stage = (source: string): string =>
  source.replaceAll(/\]\(\.\.\/\.\.\/(?=(?:playbooks|principles)\/)/gu, '](');

export const digest = (value: unknown): string => {
  const encoded = JSON.stringify(value, (_, item: unknown) => {
    if (item === null || typeof item !== 'object' || Array.isArray(item)) {
      return item;
    }

    const fields = Object.entries(item).toSorted(([left], [right]) => left.localeCompare(right));

    return Object.fromEntries(fields);
  });

  return createHash('sha256').update(encoded).digest('hex');
};
