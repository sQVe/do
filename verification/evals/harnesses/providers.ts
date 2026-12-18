import { Result, Schema } from 'effect';

import type { Adapter, Trace } from '../contracts.ts';

const usage = Schema.optional(Schema.Record(Schema.String, Schema.Unknown));

const claudeEvent = Schema.Struct({
  type: Schema.String,
  skills: Schema.optional(Schema.Array(Schema.String)),
  subtype: Schema.optional(Schema.String),
  result: Schema.optional(Schema.Unknown),
  is_error: Schema.optional(Schema.Boolean),
  usage,
  model: Schema.optional(Schema.String),
  permission_denials: Schema.optional(Schema.Array(Schema.Unknown)),
  message: Schema.optional(Schema.Struct({ content: Schema.optional(Schema.Unknown) })),
});

const googleEvent = Schema.Struct({
  event: Schema.String,
  result: Schema.optional(
    Schema.Struct({
      status: Schema.String,
      response: Schema.optional(Schema.String),
      usage,
      denied_actions: Schema.optional(Schema.Array(Schema.Unknown)),
    }),
  ),
});

const decodeClaude = Schema.decodeResult(Schema.fromJsonString(claudeEvent));
const decodeGoogle = Schema.decodeResult(Schema.fromJsonString(googleEvent));

const skillCall = Schema.is(
  Schema.Struct({
    type: Schema.Literal('tool_use'),
    name: Schema.Literal('Skill'),
    input: Schema.Struct({ skill: Schema.String }),
  }),
);

const empty = (): Trace => ({ status: 'error', commands: [], reply: '', usage: null });

const observeSkill = (content: unknown, trace: Trace) => {
  if (Array.isArray(content)) {
    const items: readonly unknown[] = content;
    const call = items.find(skillCall);

    if (call !== undefined) {
      trace.activation = call.input.skill;
    }
  }
};

const parseClaude = (lines: readonly string[]): Trace => {
  const trace = empty();

  for (const line of lines) {
    const decoded = decodeClaude(line);

    if (Result.isFailure(decoded) || trace.status === 'completed') {
      return empty();
    }

    const event = decoded.success;

    if (event.model !== undefined) {
      trace.observedModel = event.model;
    }

    observeSkill(event.message?.content, trace);

    if (event.type === 'result') {
      if (
        event.is_error !== false ||
        event.subtype !== 'success' ||
        typeof event.result !== 'string'
      ) {
        return empty();
      }

      trace.reply = event.result;
      trace.status = 'completed';
      trace.usage = event.usage ?? null;

      if (event.permission_denials) {
        trace.denied = event.permission_denials.length;
      }
    }
  }

  return trace;
};

const parseGoogle = (lines: readonly string[]): Trace => {
  const trace = empty();

  for (const line of lines) {
    const decoded = decodeGoogle(line);

    if (Result.isFailure(decoded) || trace.status === 'completed') {
      return empty();
    }

    const { event, result } = decoded.success;

    if (event !== 'result') {
      continue;
    }

    if (result?.status !== 'SUCCESS' || typeof result.response !== 'string') {
      return empty();
    }

    trace.reply = result.response;
    trace.usage = result.usage ?? null;
    trace.status = 'completed';

    if (result.denied_actions) {
      trace.denied = result.denied_actions.length;
    }
  }

  return trace;
};

const shellProbe = (script: string): string[] => ['sh', '-c', script];

export const claude: Adapter = {
  name: 'claude',
  binary: 'claude',
  mount: '.claude/skills',
  credential: 'ANTHROPIC_API_KEY',
  model: () => 'claude-sonnet-5-5',
  catalog: (model) => [
    'claude',
    '--model',
    model,
    '--verbose',
    '--no-session-persistence',
    '--output-format',
    'stream-json',
    '-p',
    'Test',
  ],
  visible: (output, name) =>
    output.split('\n').some((line) => {
      const event = decodeClaude(line);

      if (Result.isFailure(event)) {
        return false;
      }

      const { type, subtype, skills } = event.success;

      return type === 'system' && subtype === 'init' && skills?.includes(name) === true;
    }),
  smoke: shellProbe,
  args: ({ model, effort, prompt }) => [
    'claude',
    '-p',
    '--model',
    model,
    '--effort',
    effort,
    '--strict-mcp-config',
    '--no-session-persistence',
    '--verbose',
    '--output-format',
    'stream-json',
    '--tools',
    'Read,Skill,Glob,Grep,Bash',
    '--allowedTools',
    'Read,Skill,Glob,Grep,Bash',
    '--',
    prompt,
  ],
  parse: parseClaude,
};

export const antigravity: Adapter = {
  name: 'antigravity',
  binary: 'agy',
  mount: '.gemini/config/skills',
  credential: 'SAKTO_AGY_PROFILE',
  model: (effort) => 'gemini-4-neon-' + effort,
  authentication: ['agy', 'login', '--status'],
  catalog: () => null,
  smoke: shellProbe,
  args: ({ model, effort, prompt, seconds }) => [
    'agy',
    '--no-server',
    '--model',
    model,
    '--effort',
    effort,
    '--mode',
    'auto',
    '--print-timeout',
    String(seconds) + 's',
    '--output-format',
    'stream-json',
    '-p',
    prompt,
  ],
  parse: parseGoogle,
};
