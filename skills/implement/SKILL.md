---
name: implement
description: >-
  Use when the user asks to fix broken behavior, including finding and fixing the cause. Hand off a
  verified pull request, a draft explaining missing evidence, or a local fix on request.
---

# Implement

Follow the [bug fix playbook](../../playbooks/fix-bug.md) for requests like "Fix login" or "Stop
closed notes from appearing in the export." Return other requests to the caller before acting,
including requests only to diagnose, verify or suggest a fix.

Preserve unrelated work. If the cause is unknown or you have no fix to deliver, return the evidence
and blocker without publishing.

## Hand off the fix

Check that the evidence and review cover the final changes. If unrelated edits affected a check,
repeat it in isolation. Renew any review that no longer applies. For local-only work, return the
checked changes without pushing.

Before pushing, look for an existing PR for this task across branches.

- If you find one or cannot confirm where to publish, stop before pushing. Return the local fix,
  evidence and any existing PR link. Leave updates to the caller.
- Otherwise publish only this task's changes on a new branch. Open a PR ready for review when
  verification and required review are complete and no defects remain. For any gap or failure, open
  a draft PR. In the draft itself, name the gap and the next step to resolve it.

Confirm the PR targets the intended base branch and its head matches the tested revision. Report the
cause, fix, evidence, PR link and status, and pending checks. If publication fails or you find a
mismatch, report what landed and what remains uncertain. Stop without monitoring or merging.
