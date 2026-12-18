# ADR 0038: Keep the cheapest reliable check for each failure

**Date**: 2026-12-17\
**Status**: Accepted

## Context

Two tests can repeat the same work while missing the same defect. An agent can also misread
correctly recorded observations.

## Decision

Before adding a permanent test, name the failure existing checks miss. Choose the cheapest check
that reliably catches it, counting upkeep and runtime.

When reliable checks cost the same, prefer one that compares the observed result with the expected
result automatically.

## Consequences

A component test can check navigation. A real page reload can reveal a draft that survived
navigation only because it stayed in memory.

A browser check can report that a session disappeared after refresh. The recorded states let a
reviewer inspect the verdict after [cleanup](./0049-isolate-verification-data.md).

## Alternatives considered

Always choosing a unit test can miss failures that happen only between components.

An agent can interpret the observations directly when that reliably catches the failure at lower
cost. For repeated checks, count the time spent reading the results on every run.
