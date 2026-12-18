import { Result, Schema } from 'effect';

interface Trace {
  status: 'completed' | 'error';
  reply: string;
  commands: (number | null)[];
  usage: Readonly<Record<string, unknown>> | null;
}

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

      if (trace.reply.trim().length > 0) {
        trace.status = 'completed';
      }

      continue;
    }

    if (type !== 'item.completed' || item === undefined) {
      continue;
    }

    recordItem(trace, item);
  }

  return trace;
};
