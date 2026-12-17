# ADR 0042: Reserve formal verification for hard-to-test guarantees

**Date**: 2026-12-17\
**Status**: Accepted

## Context

Retries and concurrent operations can interact in orders that examples rarely cover.

## Decision

Use formal verification when a consequential guarantee is difficult to check
with ordinary tests. State the assumptions, bounds and connection to the code.

## Consequences

A model can check for duplicate writes across all retry orders within a bound.
The result covers only the modeled operations and assumptions.

## Alternatives considered

Modeling every law would add upkeep even when a direct test catches the failure.
