# ADR 0008: Leave orchestration to the harness or orchestrator

**Date**: 2026-12-17\
**Status**: Accepted

## Context

The system running the agents already tracks their work and knows when they finish.

## Decision

Let the harness or orchestrator launch agents, manage their workspaces and return results. `sakto`
describes what to delegate and how to check the result.

## Consequences

Running work in parallel depends on what the host supports.

## Alternatives considered

Building a scheduler into `sakto` would create a second place to track tasks and recover interrupted
work.
