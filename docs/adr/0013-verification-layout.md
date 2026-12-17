# ADR 0013: Group journeys and laws under `verification/`

**Date**: 2026-12-17\
**Status**: Accepted

## Context

Contributors need a predictable place to find the behavior a project promises and how to
check it.

## Decision

Use `verification/README.md` for setup, evidence and cleanup. Add `verification/journeys/`
and `verification/laws/` when each has its first entry.

## Consequences

Unit tests stay beside their code. Link to existing integration and end-to-end suites
where they already live.

## Alternatives considered

Moving all tests into one tree would separate local tests from the code they explain.
