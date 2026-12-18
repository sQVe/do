# ADR 0046: Maintain affected verification as part of implementation

**Date**: 2026-12-17\
**Status**: Accepted

## Context

Instructions can go stale when the product changes.

## Decision

Update affected journeys and checks alongside the change. Check that the user action
still causes the expected result. If the product breaks a promise, report the regression and keep
the expectation intact.

## Consequences

A renamed button may need a new selector. A button that no longer saves the draft
needs a product fix.

## Alternatives considered

Waiting for a periodic audit leaves the next agent with outdated instructions.
