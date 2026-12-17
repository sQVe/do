# ADR 0040: Select expensive checks by affected behavior

**Date**: 2026-12-17\
**Status**: Accepted

## Context

Running every browser journey on every PR can delay unrelated changes.

## Decision

Always run the checks the project requires. Run additional expensive checks only
when the change could affect the behavior they verify. Consider indirect effects
through shared code.

## Consequences

A change to shared progress storage calls for reload checks in both the hosted
and offline app. A change to unrelated documentation can skip them.

## Alternatives considered

Matching only the files in the diff can miss indirect effects.
