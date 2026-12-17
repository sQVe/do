# ADR 0034: Run one independent review per behavior change

**Date**: 2026-12-17\
**Status**: Accepted

## Context

The author can overlook the same failure in both the implementation and its tests.

## Decision

Have someone who did not implement the behavior review the change once.
A single review can cover related changes in the same diff.

## Consequences

Even a small behavior change gets a second perspective. This costs time when
the implementation is straightforward.

## Alternatives considered

Letting authors skip review based on perceived risk relies on them seeing their own blind spots.
