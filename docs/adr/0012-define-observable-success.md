# ADR 0012: Define observable success before implementation

**Date**: 2026-12-17\
**Status**: Accepted

## Context

A passing build can leave the original problem untouched.

## Decision

Before editing, ask "What could I observe that would tell me whether I succeeded?" Check
that outcome after the change.

## Consequences

For a login fix, repeat the sign-in that failed. If the agent cannot exercise it, the
result remains unverified.

## Alternatives considered

Choosing a check after implementation makes it easy to test only what the solution already
does.
