# ADR 0024: Group work by stopping point

**Date**: 2026-12-17\
**Status**: Accepted

## Context

Bug fixes, features and refactorings take different paths to the same outcome.

## Decision

Give each skill one stopping point. The investigation skill returns an explanation
without writing. The implementation skill takes verified work to a PR ready for review.

## Consequences

A new way to investigate a problem can reuse the same skill. The skill must
distinguish which procedure applies.

## Alternatives considered

A separate skill for every kind of change would repeat the same delivery decisions.
