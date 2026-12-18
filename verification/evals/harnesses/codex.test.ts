import { it, expect } from 'vitest';

import { readTrace } from './codex.ts';

const answer =
  '{"type":"item.completed","item":{"type":"agent_message","phase":"final_answer","text":"Filter missing"}}';

const done = '{"type":"turn.completed","usage":{"input_tokens":8}}';

it.each([
  ['complete', [answer, done], 'completed'],
  ['missing terminal event', [answer], 'error'],
  ['malformed trace', ['bad', answer, done], 'error'],
  ['failed turn', [answer, '{"type":"turn.failed"}'], 'error'],
  ['premature completion', [done, answer, done], 'error'],
  ['extra event', [answer, done, answer], 'error'],
  ['no answer', [done], 'error'],
] as const)('checks Codex completion: %s', (_label, lines, expected) => {
  expect(readTrace(lines).status).toBe(expected);
});
