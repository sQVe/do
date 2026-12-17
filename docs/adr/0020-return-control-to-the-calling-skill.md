# ADR 0020: Let the caller choose the next step

**Date**: 2026-12-17\
**Status**: Accepted

## Context

A bug fix can stand alone or form part of a larger workflow.

## Decision

Each skill completes its own work and returns evidence or a blocker to the agent or
skill that called it. The caller decides what happens next.

## Consequences

For "Fix login", the implementation workflow checks the evidence from the fix skill
before calling the PR skill. The fix skill needs no publishing instructions.

## Alternatives considered

Having each skill start the next one would make it hard to reuse a step on its own.
