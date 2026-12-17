# ADR 0020: Let the caller choose the next step

**Date**: 2026-12-17\
**Status**: Accepted

## Context

A bug fix can stand alone or form part of a larger workflow.

## Decision

Each skill completes its own work and returns evidence or a blocker to the agent or
skill that called it. The caller decides what happens next.

## Consequences

For "Fix login and open a PR", the PR skill uses the fix skill and checks its evidence
before publishing. The fix skill needs no publishing instructions.

## Alternatives considered

Having each skill start the next one would make it hard to reuse a step on its own.
