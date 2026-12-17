# ADR 0026: Write shared steps once

**Date**: 2026-12-17\
**Status**: Accepted

## Context

Both `full-stop` and `full-send` need to monitor CI and review feedback.

## Decision

When skills follow the same steps, write those steps once and have each skill
refer to them. Keep the decision about what happens next in the calling skill.

## Consequences

If the way we check a CI rerun changes, edit the monitoring instructions once.
Both skills pick up the change.

## Alternatives considered

Copying the steps into each skill saves a lookup but lets the copies drift.
