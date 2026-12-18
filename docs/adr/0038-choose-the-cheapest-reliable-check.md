# ADR 0038: Keep the cheapest reliable check for each failure

**Date**: 2026-12-17\
**Status**: Accepted

## Context

Two tests can repeat the same work while missing the same defect.

## Decision

Before adding a permanent test, name the failure existing checks miss. Choose the cheapest check
that reliably catches it, counting upkeep and runtime.

When a check can compare the observed result with the expected result reliably, prefer that
comparison over asking an agent to interpret raw observations. Preserve the observations so the
verdict can be inspected.

## Consequences

A component test can check navigation. A real page reload can reveal a draft that survived
navigation only because it stayed in memory.

An agent can misread a recorded sign-in sequence. A browser check can report that the session
disappeared after refresh and retain the observed states.

## Alternatives considered

Always choosing a unit test can miss failures that happen only between components.
