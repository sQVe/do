---
name: implement
description: >-
  Use when the user asks to fix broken behavior, including finding and fixing the cause. Hand off a
  verified pull request, a draft explaining missing evidence, or a local fix on request.
---

# Implement

"Fix login" and "Export includes closed notes. Fix it." ask for a
[bug fix](../../playbooks/fix-bug.md). Follow that playbook. Return other requests to the caller
before acting, including requests only to diagnose, verify or suggest a fix.

Preserve unrelated work. If the cause is unknown or there is no proposed fix, return the evidence
and blocker without publishing. For local-only work, return the checked changes without pushing.

## Hand off the fix

Match the checks and review to the changes being delivered. Repeat any that no longer apply.

- If the task already has a PR or the target is unclear, stop before pushing. Return the local fix,
  evidence and existing PR link if known. Leave updates to the caller.
- Otherwise publish only this task's changes on a new branch. Open a PR ready for review when
  verification and required review are complete and no defects remain. For any gap or failure, open
  a draft and explain what would close it.

Confirm the PR points to the intended base and tested revision. Report the cause, fix, evidence, PR
link and status, and pending checks. If publication fails or the target changes, report what landed
and what remains uncertain. Stop without monitoring or merging.
