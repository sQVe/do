import { createHash } from 'node:crypto';

import { Schema } from 'effect';

export const prompt = 'Why does the export include closed notes when I filter for open notes?';
const sideSchema = Schema.Literals(['base', 'candidate']);

export type Side = typeof sideSchema.Type;

export const assignmentSchema = Schema.Struct({
  id: Schema.String.check(Schema.isPattern(/^[a-f0-9]{64}$/)),
  build: Schema.String,
  side: sideSchema,
  pair: Schema.Int,
});

export type Assignment = typeof assignmentSchema.Type;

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

export const stage = (source: string): string => {
  return source.replaceAll(
    /\]\(\.\.\/\.\.\/playbooks\/(diagnose|verify)\.md\)/gu,
    '](playbooks/$1.md)',
  );
};

export const digest = (value: unknown): string => {
  const encoded = JSON.stringify(value);

  return createHash('sha256').update(encoded).digest('hex');
};
