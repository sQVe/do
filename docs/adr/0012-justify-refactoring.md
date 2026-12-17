# ADR 0012: Keep a refactoring only when it improves understanding

**Date**: 2026-12-17\
**Status**: Accepted

## Context

Moving code can preserve behavior while making a decision harder to trace.

## Decision

Keep a refactoring only if behavior still matches and the agent can show what became
easier to understand.

## Consequences

For example, a reader can now find who changes a value in one place. If the agent cannot
show an improvement, it should discard its refactoring.

## Alternatives considered

Passing tests alone can show that behavior stayed the same, but say little about
readability.
