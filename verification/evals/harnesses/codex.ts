import { Result, Schema } from 'effect';

import type { Adapter, Trace } from '../contracts.ts';

const eventSchema = Schema.Struct({
  type: Schema.String,
  item: Schema.optional(
    Schema.Struct({
      type: Schema.String,
      phase: Schema.optional(Schema.NullOr(Schema.String)),
      text: Schema.optional(Schema.String),
      exit_code: Schema.optional(Schema.NullOr(Schema.Int)),
    }),
  ),
  usage: Schema.optional(Schema.Record(Schema.String, Schema.Unknown)),
});

const decode = Schema.decodeResult(Schema.fromJsonString(eventSchema));

const recordItem = (trace: Trace, item: NonNullable<typeof eventSchema.Type.item>): void => {
  if (item.type === 'command_execution') {
    trace.commands.push(item.exit_code ?? null);
  }

  if (item.type === 'agent_message' && item.phase === 'final_answer') {
    trace.reply = item.text ?? '';
  }
};

export const readTrace = (lines: readonly string[]): Trace => {
  const trace: Trace = { status: 'error', reply: '', commands: [], usage: null };

  for (const line of lines) {
    if (trace.status === 'completed') {
      return { ...trace, status: 'error' };
    }

    const decoded = decode(line);

    if (Result.isFailure(decoded)) {
      return trace;
    }

    const { type, item, usage } = decoded.success;

    if (type === 'turn.failed') {
      return trace;
    }

    if (type === 'turn.completed') {
      trace.usage = usage ?? null;

      if (!trace.reply.trim()) {
        return trace;
      }

      trace.status = 'completed';

      continue;
    }

    if (type !== 'item.completed' || item === undefined) {
      continue;
    }

    recordItem(trace, item);
  }

  return trace;
};

const toolPath = '/tools:/run/current-system/sw/bin:/usr/bin:/bin';

export const codex: Adapter = {
  name: 'codex',
  binary: 'codex',
  credential: { kind: 'key', variable: 'CODEX_API_KEY' },
  efforts: ['low', 'medium', 'high'],
  launcher: 'codex.sh',
  mount: '.agents/skills',
  model: () => 'gpt-6-luna',
  catalog: {
    visible: (output, name, description, exit) =>
      exit === 0 && output.includes(name + ': ' + description),
    args: (model, prompt) => [
      'codex',
      '--disable',
      'omit_skill_descriptions',
      'debug',
      'prompt-input',
      '-c',
      'model=' + JSON.stringify(model),
      prompt,
    ],
  },
  smoke: (script) => [
    'codex',
    'sandbox',
    '-c',
    'sandbox_mode="workspace-write"',
    '--',
    'env',
    '-i',
    'PATH=' + toolPath,
    'sh',
    '-c',
    script,
  ],
  args: ({ model, effort, prompt }) => [
    'codex',
    'exec',
    '--disable',
    'omit_skill_descriptions',
    '--skip-git-repo-check',
    '--ephemeral',
    '--no-subagents',
    '--json',
    '--sandbox',
    'workspace-write',
    '-c',
    'shell_environment_policy.inherit="none"',
    '-c',
    'shell_environment_policy.set.PATH="' + toolPath + '"',
    '-m',
    model,
    '-c',
    'model_reasoning_effort=' + JSON.stringify(effort),
    prompt,
  ],
  parse: readTrace,
};
