import { it, expect } from 'vitest';

import { claude, antigravity } from './providers.ts';

it.each([
  [claude, { type: 'result', subtype: 'success', is_error: false, result: 'Done' }],
  [antigravity, { event: 'result', result: { status: 'SUCCESS', response: 'Done' } }],
] as const)('reads a terminal result from $0.name', (adapter, event) => {
  const summary = adapter.parse([JSON.stringify(event)]);
  const blank = JSON.stringify(event).replace('Done', '  ');
  expect(adapter.parse([blank]).status).toBe('error');
  expect(summary.reply).toBe('Done');
  expect(summary.status).toBe('completed');
  expect(adapter.parse([]).status).toBe('error');
  expect(adapter.parse(['bad', JSON.stringify(event)]).status).toBe('error');
  expect(adapter.parse([JSON.stringify(event), JSON.stringify(event)]).status).toBe('error');
});

it('distinguishes Claude Code 2.1.352 catalog visibility from a failed turn', () => {
  const events = [
    '{"type":"system","subtype":"init","skills":["investigate"],"model":"claude-opus-5-5"}',
    '{"type":"assistant"}',
    '{"type":"result","subtype":"success","is_error":true}',
  ];

  expect(claude.catalog?.visible(events.join('\n'), 'investigate', '', 1)).toBe(true);
  expect(claude.parse(events).status).toBe('error');
});

it('keeps API keys out of Claude tool sessions and leaves unverified activation unknown', () => {
  expect(claude.credential).toBeNull();

  const call =
    '{"type":"assistant","message":{"content":[{"type":"tool_use","name":"Skill","input":{"skill":"other"}}]}}';

  expect(claude.parse([call]).activation).toBeUndefined();
});

it('rejects unsuccessful results even if they contain text', () => {
  expect(antigravity.credential).toBeNull();

  expect(
    antigravity.parse(['{"event":"result","result":{"status":"FAILED","response":"Answer"}}'])
      .status,
  ).toBe('error');

  expect(
    claude.parse(['{"type":"result","subtype":"failed","is_error":false,"result":"Answer"}'])
      .status,
  ).toBe('error');

  expect(
    claude.parse(['{"type":"result","subtype":"success","is_error":false,"result":42}']).status,
  ).toBe('error');
});
