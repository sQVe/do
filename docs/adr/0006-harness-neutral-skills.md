# ADR 0006: Keep skills independent of the harness

**Date**: 2026-12-17\
**Status**: Accepted

## Context

Agents in different harnesses can pursue the same goal with different tools.

## Decision

Describe the action and expected result in the skill. Keep tool names and calling conventions in
host-specific guidance.

## Consequences

One skill serves multiple harnesses. Each harness still needs a way to perform the action.

## Alternatives considered

Separate skills per harness would duplicate engineering decisions and let them drift.
