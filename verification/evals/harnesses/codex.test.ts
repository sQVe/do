import { it, expect } from 'vitest';

import { codex, readTrace } from './codex.ts';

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

it('requires a successful catalog command', () => {
  expect(codex.catalog?.visible('sample: A', 'sample', 'A', 1)).toBe(false);
  expect(codex.catalog?.visible('sample: A', 'sample', 'A', 0)).toBe(true);
});

it('pins the same tool path in smoke and isolated live shells', () => {
  const settings = { model: 'model', effort: 'low', prompt: 'task', seconds: 360 };
  const path = '/tools:/run/current-system/sw/bin:/usr/bin:/bin';
  expect(codex.args(settings)).toContain('shell_environment_policy.set.PATH="' + path + '"');
  expect(codex.smoke('check')).toContain('PATH=' + path);
});

it('refuses overflow in streamed token counts', () => {
  expect(readTrace([answer, done.replace(':8', ':1e999')]).status).toBe('error');
});

it('keeps the Codex adapter offline', () => {
  expect(codex.credential).toBeNull();
});
