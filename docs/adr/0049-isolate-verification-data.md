# ADR 0049: Keep verification separate from real user data

**Date**: 2026-12-17\
**Status**: Accepted

## Context

Even opening a page can save progress or change a preference.

## Decision

Use an isolated instance and disposable data for checks that can change state.
If isolation is unavailable, report the gap. Clean up only what the run created
and preserve the evidence.

## Consequences

An investigation can save a draft in a test account without changing the
repository or touching a real user's draft.

## Alternatives considered

Using a live session risks changing user data and can hide missing setup steps.
