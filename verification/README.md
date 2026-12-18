# Verification

Use [Investigate a reported failure](journeys/investigate.md) when changing the
[investigate skill](../skills/investigate/SKILL.md), its [diagnosis](../playbooks/diagnose.md) or
[verification](../playbooks/verify.md) instructions, or how a harness discovers skills.

The journey records the comparison method and the reported cross-02 baseline. The original fixtures,
runner and grader are required to repeat the experiment. The summary alone cannot reproduce the
scores.

## Setup and cleanup

1. Use disposable projects and browser profiles. Keep each session separate from personal data.
2. Record the tested revision, harness version, model, effort, prompt and skill settings.
3. Save the reply, browser or command report, playbook reads and application file events outside the
   disposable project. Keep raw session data out of Git.
4. Close the browser and remove the temporary project and profile after the last dependent check,
   including on failure. Reopen the saved evidence to check that it survived cleanup.
