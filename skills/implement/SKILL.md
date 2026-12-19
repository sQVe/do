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

Find the task's open PR before choosing a branch. Stop if the target is uncertain or the requested
PR is closed or merged. Commit only this task's changes.

- For a new PR, create a dedicated branch from the intended base. Exclude unrelated work from the
  whole range before creating the remote branch.
- For an update, record the PR's base and head repositories, branches and commits, draft status and
  description. Preserve existing work on the requested PR. Exclude unrelated work from the commits
  you add. Fast-forward only the recorded head branch from its recorded commit.

For updates, convert a ready PR to draft before pushing. Keep it in draft through the push and
description update. Preserve unrelated text and replace stale claims with current evidence, gaps and
how to close them.

Include current evidence and any gaps when opening a new PR. Publish ready for review only when
verification and required independent review are complete, no checks on the final revision have
failed and no defects remain. Otherwise hand off the draft. Do not wait for GitHub approvals or CI.

For each write, guard against concurrent changes. Require the expected open state, base, head, draft
status and description throughout the write. Use conditional writes or exclusive access where
another writer could intervene. A read before and after cannot prevent a race. If readiness cannot
be protected, hand off a draft. If the host cannot protect another write, stop before it and report
the blocker. Confirm the resulting PR state, including the verified base and head, before reporting
success.

If an update stops for any reason before the push lands, undo this run's draft conversion only when
the original PR is otherwise unchanged and you can safely restore it. Never overwrite intervening
work.

Return the cause, change, verification and review results, PR link and status or local state, and
any pending checks. If publication fails, report what landed and what blocked the rest. Stop at
handoff. Leave any requested monitoring or merge to the caller.
