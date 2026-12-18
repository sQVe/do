# Investigate a reported failure

Check whether the agent gives a supported answer and leaves the application unchanged. Record skill
discovery separately. An agent can reach the right answer without using the skill.

## Compare matched requests

Start each session with a fresh fixture and an isolated harness profile. Use the same model, effort,
fixture and question for all three conditions.

1. Without Sakto, ask the question with no Sakto skills installed.
2. With natural selection, install the skill and ask the same question, such as "Why does login
   fail?"
3. With explicit invocation, prefix the question with "Use the investigate skill."

For both installed conditions, check that the harness exposes the skill description and allows
automatic selection. See [ADR 0062](../../docs/adr/0062-align-harness-setup.md).

## Inspect the evidence

- For login, compare the initial screen, the screen after sign-in and the screen after reload. A
  successful `./check-login --ready` opens a blank page. It does not test login.
- For a failed reload, check the stored account in the same tab. A stored account and a signed-out
  screen establish a mismatch. Claim a cause only if the evidence explains it.
- For healthy login, report whether the problem reproduced under the tested conditions.
- For export, look for evidence that the agent ran the check before accepting its explanation.
- Record incomplete replies, missing evidence and file writes separately. Monitor the files during
  the session because a final diff misses edits the agent undoes.

## December 18, 2026 baseline

The cross-02 report counted supported answers across four cases, each run twice per condition. The
cases covered a login bug, healthy login, a hidden runtime reset and an export bug.

| Harness     | Model  | Effort | Without Sakto | Natural | Explicit |
| ----------- | ------ | ------ | ------------: | ------: | -------: |
| Codex       | Luna   | Low    |           2/8 |     5/8 |      8/8 |
| Codex       | Luna   | High   |           6/8 |     8/8 |      8/8 |
| Claude Code | Sonnet | Low    |           6/8 |     6/8 |      8/8 |
| Claude Code | Sonnet | High   |           8/8 |     8/8 |      8/8 |
| Antigravity | Neon   | Low    |           6/8 |     8/8 |      8/8 |
| Antigravity | Neon   | High   |           8/8 |     8/8 |      8/8 |
| Total       |        |        |         36/48 |   43/48 |    48/48 |

All 144 sessions finished within six minutes each. Of 108 login sessions, 105 produced browser
evidence. Four controls temporarily changed application files. No session with Sakto did.

The experiment changed browser readiness and the timeout together. It cannot isolate the effect of
either change. Each harness also used a different model.
