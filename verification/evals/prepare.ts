import { parseArgs } from 'node:util';

import { Effect, FileSystem, Random, Path } from 'effect';
import { Skill } from 'effect/ai';
import { ChildProcess, ChildProcessSpawner } from 'effect/process';

import type { Adapter, Scenario, Suite } from './contracts.ts';
import { digest, order, stage, InvalidPlan } from './plan.ts';

export type Prepared = Selection['groups'][number];

const valueOption = { type: 'string' } as const;

const maxRepeats = 10;

const options = {
  base: { ...valueOption, default: 'HEAD' },
  candidate: { ...valueOption, default: 'worktree' },
  model: { ...valueOption, default: 'default' },
  effort: { ...valueOption, default: 'high' },
  repeat: valueOption,
  harness: valueOption,
  case: valueOption,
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

  const effort = values.effort;

  if (!['low', 'medium', 'high', 'all'].includes(effort)) {
    return yield* new InvalidPlan({ message: 'Use low, medium or high effort' });
  }

  const model = values.model;

  if (!/^[a-zA-Z0-9][a-zA-Z0-9._-]*$/u.test(model)) {
    return yield* new InvalidPlan({ message: 'Invalid model name' });
  }

  return {
    repeat,
    harness: values.harness,
    caseName: values.case,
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

const readSource = Effect.fn('readSource')(function* (root: string, source: string) {
  const files = yield* FileSystem.FileSystem;
  const path = yield* Path.Path;
  const target = path.resolve(root, source);
  const actual = yield* files.realPath(target);

  if (actual !== target) {
    return yield* new InvalidPlan({ message: 'Linked guidance must be a regular file: ' + source });
  }

  return yield* files.readFileString(actual);
});

const load = Effect.fn('load')(function* (root: string, ref: string, name: string) {
  const path = yield* Path.Path;
  const worktree = ref === 'worktree';

  const revision = worktree
    ? ref
    : (yield* git(['rev-parse', '--verify', '--end-of-options', ref + '^{commit}'])).trim();

  const bundle: Record<string, string> = {};
  const pending = new Set(['SKILL.md']);

  for (const target of pending) {
    const entry = target === 'SKILL.md';
    const source = entry ? 'skills/' + name + '/SKILL.md' : target;

    const text = worktree
      ? yield* readSource(root, source)
      : yield* git(['show', revision + ':' + source]);

    const installed = entry ? stage(text) : text;

    bundle[target] = installed;
    const parent = path.dirname(target);

    for (const match of installed.matchAll(/\]\(([^)#\s]+)[^)]*\)/gu)) {
      const link = match[1];

      if (link === undefined || /^https?:/u.test(link)) {
        continue;
      }

      const resolved = path.join(parent, link);

      if (!/^(?:playbooks|principles)\/[\w./-]+\.md$/u.test(resolved)) {
        return yield* new InvalidPlan({ message: 'Unsupported guidance link: ' + link });
      }

      pending.add(resolved);
    }
  }

  const skill = yield* Skill.fromFiles(bundle);

  if (skill.frontmatter.name !== name) {
    return yield* new InvalidPlan({ message: 'Unexpected skill name' });
  }

  return { revision, bundle, description: skill.frontmatter.description, hash: digest(bundle) };
});

const select = <T extends { name: string }>(
  items: readonly T[],
  name: string | undefined,
): readonly T[] => {
  if (name === undefined) {
    return items.slice(0, 1);
  }

  return name === 'all' ? items : items.filter((item) => item.name === name);
};

const fixtureFor = Effect.fn('fixtureFor')(function* (
  root: string,
  suite: string,
  scenario: Scenario,
) {
  const files = yield* FileSystem.FileSystem;
  const fixture: Record<string, string> = {};

  for (const [target, source] of Object.entries(scenario.files)) {
    fixture[target] = yield* files.readFileString(
      root + '/verification/evals/' + suite + '/fixtures/' + source,
    );
  }

  const driver = yield* files.readFileString(root + '/verification/evals/' + scenario.driver);

  return { fixture, driverHash: digest(driver), fixtureHash: digest(fixture) };
});

export const prepare = Effect.fn('prepare')(function* (
  args: readonly string[],
  suite: Suite,
  adapters: readonly Adapter[],
  root: string,
) {
  const config = yield* parse(args);
  const cases = select(suite.cases, config.caseName);
  const harnesses = select(adapters, config.harness);

  if (cases.length === 0) {
    return yield* new InvalidPlan({ message: 'Unknown case: ' + config.caseName });
  }

  if (harnesses.length === 0) {
    return yield* new InvalidPlan({ message: 'Unknown harness: ' + config.harness });
  }

  if (harnesses.length > 1 && config.model !== 'default') {
    return yield* new InvalidPlan({ message: 'Select one harness for a model override' });
  }

  const base = yield* load(root, config.base, suite.name);
  const candidate = yield* load(root, config.candidate, suite.name);
  const efforts = config.effort === 'all' ? ['low', 'high'] : [config.effort];
  const groups = [];

  for (const scenario of cases) {
    const { fixture, fixtureHash, driverHash } = yield* fixtureFor(root, suite.name, scenario);

    for (const adapter of harnesses) {
      for (const effort of efforts) {
        const model = config.model === 'default' ? adapter.model(effort) : config.model;
        const first = yield* Random.nextBoolean;
        const sides = order(config.repeat, first);

        const plan = {
          suite: suite.name,
          harness: adapter.name,
          case: scenario.name,
          prompt: scenario.prompt,
          model,
          effort,
          seconds: 360,
          fixtureHash,
          driverHash,
          rubric: digest([scenario.rubric, scenario.expected]),
          order: sides,
        };

        groups.push({ scenario, adapter, fixture, plan, base, candidate });
      }
    }
  }

  const sessions = groups.length * config.repeat * 2;
  const plans = groups.map((group) => group.plan);
  const seconds = plans.reduce((total, item) => total + item.seconds * item.order.length, 0);

  const summary = {
    base: base.revision,
    candidate: candidate.revision,
    baseHash: base.hash,
    candidateHash: candidate.hash,
    identical: base.hash === candidate.hash,
    sessions,
    seconds,
    groups: plans,
    omissions: [],
    capabilities: 'unprobed',
  };

  return { groups, summary, allowIdentical: config.allowIdentical };
});

export type Selection = Effect.Success<ReturnType<typeof prepare>>;
