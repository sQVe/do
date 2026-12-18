# ADR 0064: Observe skill actions independently

**Date**: 2026-12-18\
**Status**: Accepted

## Context

An answer can describe the expected result without running the check. A clean final tree can hide a
temporary edit.

## Decision

Collect journey results and project changes outside the evaluated agent. Count a check only when its
result matches the assigned trial and build and the client acknowledges delivery before the session
ends.

## Consequences

An observed edit blocks a read-only trial even if undone. Browser readiness alone cannot establish
that the agent exercised login.

## Alternatives considered

Trusting the final reply alone lets a plausible guess count as observation.
