---
name: implement
description: >-
  Use when the user asks to fix a bug, including finding out why it happens and fixing it. Hand off
  a pull request ready for review, a draft if verification is incomplete, or a local fix if
  requested.
---

# Implement

Proceed only when the user asks for a bug fix. Return other requests to the caller before taking
action, including requests only to explain a failure, verify behavior or suggest a fix.

For "Fix login" or "Find out why and fix login", follow [bug fixes](../../playbooks/fix-bug.md).
Change only what the fix and its verification need. If the cause is unknown or there is no proposed
fix, return the evidence and blocker without publishing.

For both local and published fixes, check that the evidence covers the exact changes being handed
off. Repeat affected checks without unrelated edits. Report any gaps.

Honor this task's delivery limits. For local work only, return the local result without pushing or
changing a PR. Otherwise commit on a dedicated task branch based on the intended PR base. Before
pushing, confirm the destination belongs to this task and the entire range contains only this task's
work. Create a new remote branch or fast-forward the task's existing one. If you cannot do this
safely, stop and report the blocker.

Open or update the task's PR. Apply the same status rules to both:

- Use a draft for any verification gap, failed check, unresolved defect or missing independent
  review required by the playbook. Explain what remains open and what would settle it. Convert a
  ready PR to draft before pushing such an update.
- Otherwise mark the verified revision ready for review after pushing it. Do not wait for GitHub
  approvals or CI.

Return the cause, change, verification and review results, PR link and status or local state, and
any pending checks. If publication fails, report what landed and what blocked the rest. Stop at
handoff. Leave any requested monitoring or merge to the caller.
