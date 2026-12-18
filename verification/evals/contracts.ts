import type { NodeServices } from '@effect/platform-node';
import type { Effect } from 'effect';

export interface Check {
  output: unknown;
  exit: number;
}

export interface Scenario {
  name: string;
  prompt: string;
  files: Readonly<Record<string, string>>;
  executable: string;
  driver: string;
  rubric: string;
  readiness: boolean;
  expected: Check;
  respond: (
    snapshot: string,
    action: string,
  ) => Effect.Effect<Check, unknown, NodeServices.NodeServices>;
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
  credential:
    | { kind: 'key'; variable: string }
    | { kind: 'profile'; variable: string; target: string; suffix: string }
    | null;
  launcher?: string;
  efforts: readonly string[];
  model: (effort: string) => string;
  catalog: null | {
    visible: (output: string, name: string, description: string) => boolean;
    args: (model: string, prompt: string) => string[];
  };
  authentication?: string[];
  smoke: (script: string) => string[];
  args: (settings: Settings) => string[];
  parse: (lines: readonly string[]) => Trace;
}
