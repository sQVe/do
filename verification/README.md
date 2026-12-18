# Verification

Use [Investigate a reported failure](journeys/investigate.md) when changing the
[investigate skill](../skills/investigate/SKILL.md), its [diagnosis](../playbooks/diagnose.md) or
[verification](../playbooks/verify.md) instructions, or how a harness discovers skills.

Use the [export evaluation](evals/README.md) to compare skill revisions with Codex. Planning, smoke
checks and regrading require no model sessions.

The [cross-02 experiment](experiments/cross-02/README.md) includes the source archive, prompts,
grading rules and baseline scores. Start with the export fixture to check setup without model usage.

## Setup and cleanup

1. Use disposable projects and browser profiles. Keep each session separate from personal data.
2. Record the tested revision, harness version, model, effort, prompt and skill settings.
3. Save the reply, browser or command report, playbook reads and application file events outside the
   disposable project. Keep raw session data out of Git.
4. Close the browser and remove the temporary project and profile after the last dependent check,
   including on failure. Reopen the saved evidence to check that it survived cleanup.
