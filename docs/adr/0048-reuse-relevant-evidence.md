# ADR 0048: Reuse evidence while it still applies

**Date**: 2026-12-17\
**Status**: Accepted

## Context

A later commit can leave one journey unchanged and invalidate another.

## Decision

Record the tested commit with the evidence. Compare later changes with the behavior, build and
environment the evidence covers. Repeat affected checks and any check whose evidence may no longer
apply. Follow the [project check requirements](./0040-select-expensive-checks.md).

## Consequences

An unrelated README edit can leave login evidence valid. A storage change can require new reload
checks in both the hosted app and its offline version.

## Alternatives considered

Repeating every journey after each commit spends time on unchanged behavior.
