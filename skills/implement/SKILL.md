---
name: implement
description: >-
  Use when the user asks to fix broken behavior or add a feature. Hand off a verified pull request,
  a draft explaining missing evidence, or local changes on request.
---

# Implement

Choose the playbook by the outcome the user wants. Return other requests to the caller before
acting, including requests only to diagnose, verify or suggest an approach.

- Restore expected behavior, such as "Fix login" or "Stop exporting closed notes." Follow
  [Fix a bug](../../playbooks/fix-bug.md).
- Add new behavior, such as "Add CSV export." Follow
  [Add a feature](../../playbooks/add-feature.md).

Preserve unrelated work. Keep real user data unchanged. Follow
[verification](../../playbooks/verify.md) for every check. If you have no change to deliver, return
the evidence and blocker without publishing.

## Verify and review

Check the requested outcome, exercise affected behavior and run required project checks. If a
required check cannot run or leaves an outcome unverified, ask independent QA to check that outcome.
Report any remaining gaps.

Get one independent review of the finished diff and evidence. Skip review only if the entire diff is
ordinary prose, formatting or purely cosmetic styling. Never skip review for agent instructions. For
cosmetic styling, show that affected controls remain usable. Check findings yourself and verify each
repair.

After two failed repairs of the same problem, stop editing and test the assumption behind them.
Resume only if new evidence supports a different approach. Otherwise report the blocker at handoff.

## Hand off the change

Check that the evidence and review cover the final changes. If unrelated edits affected a check,
repeat it in isolation. Renew any review that no longer applies. For local-only work, return the
checked changes without pushing.

Before pushing, look for an existing PR for this task across branches.

- If you find one or cannot confirm where to publish, stop before pushing. Return the local changes,
  evidence and any existing PR link. Leave updates to the caller.
- Otherwise publish only this task's changes on a new branch. Open a PR ready for review when
  verification and required review are complete and no defects remain. For any gap or failure, open
  a draft PR. In the draft itself, name the gap and the next step to resolve it.

Confirm the PR targets the intended base branch and its head matches the tested revision. Report the
change, evidence, PR link and status, and pending checks. If publication fails or you find a
mismatch, report what landed and what remains uncertain. Stop without monitoring or merging.
