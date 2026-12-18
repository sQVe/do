# ADR 0049: Keep verification separate from real user data

**Date**: 2026-12-17\
**Status**: Accepted

## Context

Even opening a page can save progress or change a preference.

## Decision

A check known to be read-only can run against the requested target. For example, a documented
read-only endpoint can identify the deployed build.

Use an isolated instance and disposable data whenever a step might change state, including when its
effects are unknown. This applies to setup, focused diagnostic checks and cleanup. If isolation is
unavailable, report the gap. Clean up only what the run created and preserve the evidence.

## Consequences

An investigation can save a draft in a test account without changing the repository or touching a
real user's draft.

## Alternatives considered

Using a live session risks changing user data and can hide missing setup steps.
