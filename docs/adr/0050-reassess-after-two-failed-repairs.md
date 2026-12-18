# ADR 0050: Reassess after two failed repairs

**Date**: 2026-12-17\
**Status**: Accepted

## Context

Repeated fixes can fail because they share a mistaken assumption about the cause.

## Decision

After two failed attempts to fix the same problem, stop editing and test the
assumption behind the repairs. Resume only when new evidence supports a different
approach. Otherwise, report the blocker. Ask the user only for a decision,
information or access the agent cannot obtain on its own.

## Consequences

If two cookie changes fail to restore login, inspect the sign-in flow. A trace
showing a redirect to the wrong host gives the agent a reason to fix the redirect
without waiting for the user.

## Alternatives considered

Automatic escalation interrupts the user even when the agent can find the cause.
