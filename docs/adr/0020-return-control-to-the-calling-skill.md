# ADR 0020: Let the caller choose the next step

**Date**: 2026-12-17\
**Status**: Accepted

## Context

A bug fix can stand alone or form part of a larger workflow.

## Decision

Each skill completes its own work and returns evidence or a blocker to the agent or
skill that called it. The caller decides what happens next.

## Consequences

For "Full stop. Fix login", the implementation skill returns the PR and evidence.
The calling skill continues monitoring until the PR is ready to merge or blocked.

## Alternatives considered

Having each skill start the next one would make it hard to reuse a step on its own.
