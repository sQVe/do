# ADR 0036: Use independent QA to close evidence gaps

**Date**: 2026-12-17\
**Status**: Accepted

## Context

Repeating a proven journey costs time while a different outcome may still be untested.

## Decision

Name the required behavior the evidence leaves unverified. Ask an agent who did
not implement the change to exercise that behavior independently.

## Consequences

A recording of a successful automated Safari sign-in needs no repeat run.
A Chromium recording leaves Safari unverified. If nobody can run Safari, say so.

## Alternatives considered

Assigning a separate tester to every journey duplicates checks that already prove the outcome.
