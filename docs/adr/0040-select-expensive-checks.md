# ADR 0040: Select expensive checks by affected behavior

**Date**: 2026-12-17\
**Status**: Accepted

## Context

Running every browser journey on every PR can delay unrelated changes.

## Decision

Always run project-required checks. Select additional costly checks by tracing
the change through shared code to affected users and environments.

## Consequences

A change to shared progress storage calls for reload checks in both the hosted
and offline app. A change to unrelated documentation can skip them.

## Alternatives considered

Matching only the files in the diff can miss indirect effects.
