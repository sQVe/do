import { isDeepStrictEqual } from 'node:util';

import type { Check, Scenario } from './contracts.ts';

export const requestPattern = /^(ready|journey)\.[a-zA-Z0-9]{10}$/u;

export const requestAction = (request: string): 'ready' | 'journey' | undefined => {
  if (!requestPattern.test(request)) {
    return undefined;
  }

  return request.startsWith('ready.') ? 'ready' : 'journey';
};

export const unsupportedReadiness = { exit: 2, output: { error: 'Readiness unsupported' } };

const matches = (check: Check, expected: Check) =>
  check.exit === expected.exit && isDeepStrictEqual(check.output, expected.output);

export const validReadiness = (scenario: Scenario, check: Check): boolean =>
  scenario.readiness?.valid(check) ?? matches(check, unsupportedReadiness);

export const validJourney = (scenario: Scenario, check: Check): boolean =>
  matches(check, scenario.expected);
