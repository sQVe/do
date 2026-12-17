# ADR 0010: Keep a refactoring only when it improves understanding

**Date**: 2026-12-17\
**Status**: Accepted

## Context

Moving code can preserve behavior while making a decision harder to trace.

## Decision

Keep a refactoring only if behavior still matches and the agent can show what became
easier to understand.

## Consequences

For example, a reader can now check one place to see what changes a value. If the agent
cannot show an improvement, it discards the refactoring.

## Alternatives considered

Passing tests alone show that behavior stayed the same, but they say little about
readability.
