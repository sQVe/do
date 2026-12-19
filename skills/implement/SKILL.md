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
Change only what the fix and its verification need. If there is no supported fix, return the
evidence and blocker without publishing.

Honor the delivery limits for this task. If the user wants local work only, stop before pushing or
opening a PR. Otherwise commit and push only this task's changes and open or update its PR.

- Open it ready for review only when all required outcomes and checks pass, review is complete and
  no defects remain open.
- Open a draft for failed or incomplete verification, unresolved defects or missing review. Explain
  what remains open and what would settle it.

Return the cause, change, verification and review results, PR link and status or local state, and
any pending checks. If publication fails, report what landed and what blocked the rest. Stop at
handoff. Leave any requested monitoring or merge to the caller.
