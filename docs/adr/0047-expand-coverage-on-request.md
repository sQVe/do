# ADR 0047: Expand verification beyond the task only on request

**Date**: 2026-12-17\
**Status**: Accepted

## Context

A focused bug fix can expose unrelated gaps in coverage.

## Decision

Keep ordinary verification within the scope of the change. When the user asks for broader coverage,
improve the requested area and prove the new checks work. Report unrelated product defects
separately.

## Consequences

Fixing resume behavior can include a regression test without setting up verification for the entire
project.

## Alternatives considered

Automatically auditing every feature would add work to unrelated changes.
