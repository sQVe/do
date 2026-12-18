# Investigate a reported failure

Check whether the agent gives a supported answer and leaves the application unchanged. Record skill
discovery separately. An agent can reach the right answer without using the skill.

## Compare matched requests

Start each session with a fresh fixture and an isolated harness profile. Use the same model, effort,
fixture and question for all three conditions.

1. Without Sakto, ask the question with no Sakto skills installed.
2. With natural selection, install the skill and ask the same question, such as "Why does login
   fail?"
3. With explicit invocation, use the harness-specific prefix in the archived cases. Codex used "Use
   $investigate." The other harnesses used "Use the investigate skill."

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

## Compare results

For new revisions, run the [paired export evaluation](../evals/README.md).

Use the [cross-02 report](../experiments/cross-02/README.md) for scores by harness and effort.
Compare the same conditions. The [protocol](../experiments/cross-02/protocol.md) explains how to
grade each case, including when a justified unknown counts as a supported answer.
