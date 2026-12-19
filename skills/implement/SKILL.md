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

Preserve unrelated work. For local and published fixes, match the evidence and independent review to
the final diff and its base. Repeat affected checks in isolation and renew review where later
changes invalidate it. Report any gaps.

Honor this task's delivery limits. For local work only, return the result without pushing or
changing a PR.

## Publish for review

Find the task's PR before choosing a branch. Stop if the target is uncertain. Commit only this
task's changes. Before pushing, confirm the entire range from the intended base contains only this
task's work.

- For a new PR, use a dedicated task branch from that base and create a new remote branch.
- For an update, record the PR's head repository, branch, commit and draft status. Push only a
  fast-forward of that commit to that exact repository and branch. Stop if the target changes.

Use a draft for any verification gap, failed check, unresolved defect or missing independent review
required by the playbook. Convert a ready PR to draft before pushing such an update. If this run
converted the PR and the push fails, restore the previous status only if the original head is
unchanged and you can rule out intervening edits.

Otherwise publish ready for review. Check the remote head against the verified commit immediately
before and after setting ready status. For an already ready PR, check the head immediately after the
push. If the head differs or you cannot confirm it, keep or restore draft status and report the
blocker.

Update the PR description with current evidence, remaining gaps and how to close them. Do not wait
for GitHub approvals or CI.

Return the cause, change, verification and review results, PR link and status or local state, and
any pending checks. If publication fails, report what landed and what blocked the rest. Stop at
handoff. Leave any requested monitoring or merge to the caller.
