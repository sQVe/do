# ADR 0037: Separate what to prove from how to check it

**Date**: 2026-12-17\
**Status**: Accepted

## Context

A user goal can stay the same as its verification moves from a manual run to a script.

## Decision

State the promise first. A law describes a lasting guarantee. A journey describes a user goal and
the actions that reach it. Choose a check that can observe the result.

| Check            | What it exercises                             |
| ---------------- | --------------------------------------------- |
| Unit test        | An isolated decision                          |
| Integration test | Components working together across a boundary |
| Browser test     | Behavior in a real browser                    |

## Consequences

A browser test can also be an integration test. Its scope depends on what it exercises.

## Alternatives considered

Assigning each journey a browser test would exclude CLI journeys and manual checks.
