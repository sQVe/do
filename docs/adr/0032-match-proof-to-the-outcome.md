# ADR 0032: Match proof to the promised outcome

**Date**: 2026-12-17\
**Status**: Accepted

## Context

A mocked login response can pass while Safari still rejects the session cookie.

## Decision

Exercise the promised behavior under the conditions that matter. An automated test counts as direct
proof when it observes that outcome under those conditions.

Apply the same standard to each harness. Offline planning and smoke checks establish only the inputs
and setup they exercise. Grading saved evidence assesses only the recorded trial. A claim about live
skill use requires an observed model session under the stated conditions.

## Consequences

For a Safari login fix, start signed out in Safari and verify the session survives a refresh. If
Safari is unavailable, report the gap and do not claim the change is ready.

## Alternatives considered

Relying on passing tests alone can hide a failure on the affected platform.
