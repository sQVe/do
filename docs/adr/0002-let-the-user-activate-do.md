# ADR 0002: Let the user activate `do`

**Date**: 2026-12-17\
**Status**: Accepted

## Context

Users may want help with one task and an ordinary conversation about the next.

## Decision

The user explicitly invokes `do` when they want its guidance.

## Consequences

Users control when to start `do`, but they need to know how to invoke it in their host.

## Alternatives considered

An always-loaded rule could start `do` automatically, at the risk of interrupting unrelated work.
