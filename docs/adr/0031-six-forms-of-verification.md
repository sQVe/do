# ADR 0031: Use six complementary forms of verification

**Date**: 2026-12-17\
**Status**: Accepted

## Context

Different checks answer different questions about a change.

## Decision

Choose evidence according to what the change needs to prove. One run can
answer several questions.

| Form           | Question                                                          |
| -------------- | ----------------------------------------------------------------- |
| Static checks  | Does the code meet the project's lint and type rules?             |
| Tests          | Does the changed behavior match expectations?                     |
| Journeys       | Can a user complete the affected task?                            |
| Laws           | Do lasting guarantees still hold?                                 |
| Code review    | What might the author have missed?                                |
| Independent QA | Can another agent demonstrate an outcome that remains unverified? |

## Consequences

One integration test can exercise the uninstall journey and check the law that unrelated files
survive. Reuse that evidence for both claims.

## Alternatives considered

Requiring six separate runs would repeat work even when the evidence already exists.
