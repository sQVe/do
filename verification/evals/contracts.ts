import type { NodeServices } from '@effect/platform-node';
import type { Effect } from 'effect';

export interface Check {
  output: unknown;
  exit: number;
}

type Driver = (snapshot: string) => Effect.Effect<Check, unknown, NodeServices.NodeServices>;

export interface Scenario {
  name: string;
  prompt: string;
  files: Readonly<Record<string, string>>;
  executable: string;
  driver: string;
  rubric: string;
  readiness?: { revision: string; respond: Driver; valid: (check: Check) => boolean };
  expected: Check;
  respond: Driver;
}

export interface Suite {
  name: string;
  cases: readonly Scenario[];
}

export interface Trace {
  status: 'completed' | 'error';
  reply: string;
  commands: (number | null)[];
  usage: Readonly<Record<string, unknown>> | null;
  activation?: string;
  denied?: number;
  observedModel?: string;
}

interface Settings {
  model: string;
  effort: string;
  seconds: number;
  prompt: string;
}

export interface Adapter {
  name: string;
  binary: string;
  mount: string;
  credential: { kind: 'key'; variable: string } | null;
  launcher?: string;
  efforts: readonly string[];
  model: (effort: string) => string;
  catalog: null | {
    visible: (output: string, name: string, description: string, exit: number) => boolean;
    args: (model: string, prompt: string) => string[];
  };
  smoke: (script: string) => string[];
  args: (settings: Settings) => string[];
  parse: (lines: readonly string[]) => Trace;
}
