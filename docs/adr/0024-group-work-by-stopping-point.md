# ADR 0024: Group work by stopping point

**Date**: 2026-12-17\
**Status**: Accepted

## Context

Bug fixes, features and refactorings take different paths to the same outcome.

## Decision

Give each skill one stopping point. Investigation is read-only and ends with an
explanation. `implement` publishes verified work in a PR ready for review.

## Consequences

A new way to investigate a problem can reuse the same skill. The skill must
choose which procedure applies.

## Alternatives considered

A separate skill for every kind of change would repeat the same delivery decisions.
