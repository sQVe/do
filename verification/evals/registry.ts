import type { Suite } from './contracts.ts';
import { codex } from './harnesses/codex.ts';
import { claude, antigravity } from './harnesses/providers.ts';
import { exportCase } from './investigate/export.ts';
import { loginCases } from './investigate/login.ts';

export const adapters = [codex, claude, antigravity];
export const suites: Suite[] = [{ name: 'investigate', cases: [exportCase, ...loginCases] }];
