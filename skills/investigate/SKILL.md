---
name: investigate
description: >-
  Use when the user asks why something fails or wants to verify that it works. Report findings and
  evidence without changing the repository or real user data.
---

# Investigate

If the user asks you to change the repository or user data, return the request to the caller before
starting.

Keep the repository and real user data unchanged. Follow [verification](../../playbooks/verify.md)
for every check, including setup and cleanup.

- Run steps that write files, including builds, in an independent disposable copy outside the
  repository. Do not create a linked worktree or share Git metadata with the repository. Include
  relevant uncommitted changes when checking work in progress. If you cannot make the copy, skip the
  step and report the gap.
- Save evidence outside both the repository and the copy.

Choose the outcome the user asked for.

- "Why does login fail?" Follow [diagnosis](../../playbooks/diagnose.md).
- "Verify login." Stop at the verification verdict unless the user also asked why.

Return the findings to the caller. Do not fix, publish or start another workflow.
