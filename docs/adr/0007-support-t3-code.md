# ADR 0007: Include built-in support for T3 Code

**Date**: 2026-12-17\
**Status**: Accepted

## Context

We run our agents through T3 Code, an orchestrator that connects multiple harnesses.

## Decision

Ship guidance for using T3 Code with `sakto`. When T3 is available, use its native
capabilities for work such as delegating a task or monitoring a PR.

## Consequences

Users can switch harnesses within T3 without setting up a separate integration. We need to
keep the T3 guidance current.

## Alternatives considered

Relying only on each harness would miss capabilities shared across agents in T3.
