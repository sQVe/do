# ADR 0024: Group work by stopping point

**Date**: 2026-12-17\
**Status**: Accepted

## Context

Bug fixes, features and refactorings take different paths to the same outcome.

## Decision

Give each skill one stopping point. `investigate` is read-only and returns
findings. `implement` publishes verified work in a PR ready for review.

## Consequences

"Verify login" uses `investigate` and ends with evidence or a gap.
"Set up verification" and "Improve offline verification" use `implement`.

## Alternatives considered

A separate skill for every kind of change would repeat the same delivery decisions.
