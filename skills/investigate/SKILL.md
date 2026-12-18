---
name: investigate
description: >-
  Use when the user asks why something fails or wants to verify that it works. Report findings and
  evidence without changing the project or real user data.
---

# Investigate

Keep the repository and real user data unchanged throughout the investigation.

- Only run checks directly against the target when they are known to be read-only. Use an isolated
  instance and disposable data for any step that might change state, including focused diagnostic
  checks. Even opening a draft can trigger a save.
- Run steps that write files, including setup and builds, in an independent disposable copy outside
  the repository. Do not create a linked worktree or share Git metadata with the source. Include
  relevant uncommitted changes when checking work in progress.
- Keep evidence outside both the source and the disposable copy. If a step requires isolation and
  you cannot provide it, skip it and report what remains unknown.

Choose the outcome the user asked for. If they want a change, return that request to the caller
before starting an investigation.

- "Why does login fail?" Follow [diagnosis](../../playbooks/diagnose.md) to explain the cause or say
  what remains unknown.
- "Verify login." Follow [verification](../../playbooks/verify.md) to report what happened. Stop at
  the verdict unless the user also asked why.

Return the findings to the caller and stop. Do not fix the problem, publish changes or start another
workflow.
