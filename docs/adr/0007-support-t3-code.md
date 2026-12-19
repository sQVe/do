# ADR 0007: Include built-in support for T3 Code

**Date**: 2026-12-17\
**Status**: Accepted

## Context

We run our agents through T3 Code, an orchestrator that connects multiple harnesses.

## Decision

Ship guidance for using T3 Code with `sakto`. When T3 is available, use its native capabilities for
work such as delegating a task or monitoring a PR.

Prefer the T3 browser for interactive checks, screenshots and recordings when it supports the
requested environment and [isolation](./0049-isolate-verification-data.md). This lets the user
follow the check and see [visual evidence](./0033-present-visual-evidence.md) in the same workspace.

## Consequences

Users can switch harnesses within T3 without setting up a separate integration. We need to keep the
T3 guidance current.

## Alternatives considered

Relying only on each harness would miss capabilities shared across agents in T3.
