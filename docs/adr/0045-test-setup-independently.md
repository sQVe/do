# ADR 0045: Have a fresh agent test the setup instructions

**Date**: 2026-12-17\
**Status**: Accepted

## Context

The author may remember a required step that the instructions omit.

## Decision

Before calling setup complete, have a fresh agent follow the written instructions without coaching.
It must start from a clean environment, complete a representative journey, capture evidence and
confirm the evidence survives cleanup.

## Consequences

If the agent needs an undocumented setup step, correct the instructions and recheck the affected
steps. Report any remaining gaps.

## Alternatives considered

An author walkthrough alone cannot show whether another agent can repeat the setup.
