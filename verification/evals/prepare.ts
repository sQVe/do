import { parseArgs } from 'node:util';

import { Effect, FileSystem, Random } from 'effect';
import { Skill } from 'effect/ai';
import { ChildProcess, ChildProcessSpawner } from 'effect/process';

import { exportCase } from './investigate/export.ts';
import { digest, order, stage } from './plan.ts';
import { InvalidPlan } from './report.ts';

const valueOption = { type: 'string' } as const;

const maxRepeats = 10;

const options = {
  base: { ...valueOption, default: 'HEAD' },
  candidate: { ...valueOption, default: 'worktree' },
  model: { ...valueOption, default: 'gpt-6-luna' },
  effort: { ...valueOption, default: 'high' },
  repeat: valueOption,
  harness: { ...valueOption, default: 'codex' },
  case: { ...valueOption, default: 'export' },
  'allow-identical': { type: 'boolean' },
} as const;

const parse = Effect.fn('parse')(function* (args: readonly string[]) {
  const parsed = yield* Effect.try({
    try: () => parseArgs({ args: [...args], options }),
    catch: (error) => new InvalidPlan({ message: String(error) }),
  });

  const { values } = parsed;
  const repeat = Number(values.repeat ?? 2);

  if (!Number.isSafeInteger(repeat) || repeat < 1 || repeat > maxRepeats) {
    return yield* new InvalidPlan({ message: 'Use --repeat 1 through 10' });
  }

  if (values.harness !== 'codex') {
    return yield* new InvalidPlan({ message: 'Only --harness codex is supported' });
  }

  if (values.case !== 'export') {
    return yield* new InvalidPlan({ message: 'Only --case export is supported' });
  }

  const effort = values.effort;

  if (!['low', 'medium', 'high'].includes(effort)) {
    return yield* new InvalidPlan({ message: 'Use low, medium or high effort' });
  }

  const model = values.model;

  if (!/^[a-zA-Z0-9][a-zA-Z0-9._-]*$/u.test(model)) {
    return yield* new InvalidPlan({ message: 'Invalid model name' });
  }

  return {
    repeat,
    model,
    effort,
    base: values.base,
    candidate: values.candidate,
    allowIdentical: values['allow-identical'] ?? false,
  };
});

const git = Effect.fn('git')(function* (args: string[]) {
  const spawner = yield* ChildProcessSpawner.ChildProcessSpawner;
  const output = yield* spawner.string(ChildProcess.make('git', args));

  if (!output) {
    return yield* new InvalidPlan({ message: 'Cannot read ' + args.join(' ') });
  }

  return output;
});

const load = Effect.fn('load')(function* (ref: string) {
  const files = yield* FileSystem.FileSystem;
  const worktree = ref === 'worktree';

  const revision = worktree
    ? ref
    : (yield* git(['rev-parse', '--verify', '--end-of-options', ref + '^{commit}'])).trim();

  const read = (path: string) =>
    worktree ? files.readFileString(path) : git(['show', revision + ':' + path]);

  const source = yield* read('skills/investigate/SKILL.md');
  const installed = stage(source);
  const skill = yield* Skill.fromFiles({ 'SKILL.md': installed });

  if (skill.frontmatter.name !== 'investigate') {
    return yield* new InvalidPlan({ message: 'Expected the investigate skill' });
  }

  const verify = yield* read('playbooks/verify.md');
  const diagnose = yield* read('playbooks/diagnose.md');

  const bundle = {
    'SKILL.md': installed,
    'playbooks/verify.md': verify,
    'playbooks/diagnose.md': diagnose,
  };

  return { revision, bundle, description: skill.frontmatter.description, hash: digest(bundle) };
});

export const prepare = Effect.fn('prepare')(function* (args: readonly string[]) {
  const config = yield* parse(args);
  const base = yield* load(config.base);
  const candidate = yield* load(config.candidate);
  const files = yield* FileSystem.FileSystem;
  const fixture: Record<string, string> = {};

  for (const name of exportCase.files) {
    fixture[name] = yield* files.readFileString(
      'verification/evals/investigate/fixtures/export/' + name,
    );
  }

  const first = yield* Random.nextBoolean;
  const sides = order(config.repeat, first);

  const plan = {
    harness: 'codex',
    case: exportCase.name,
    prompt: exportCase.prompt,
    model: config.model,
    effort: config.effort,
    seconds: 360,
    sessions: sides.length,
    base: base.revision,
    candidate: candidate.revision,
    baseHash: base.hash,
    candidateHash: candidate.hash,
    fixtureHash: digest(fixture),
    identical: base.hash === candidate.hash,
    order: sides,
  };

  return { plan, base, candidate, fixture, allowIdentical: config.allowIdentical };
});

export type Prepared = Effect.Success<ReturnType<typeof prepare>>;
