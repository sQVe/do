# ADR 0014: Describe a journey as a repeatable user scenario

**Date**: 2026-12-17\
**Status**: Accepted

## Context

A screenshot of a dashboard cannot show whether signing in worked or the session was
already active.

## Decision

Give each journey a known starting state, user actions and observable results. Capture the
actions and their effects on the running product.

## Consequences

Keep manual steps in Markdown when automation costs more than it saves.
Link to existing tests for the parts they cover. Document only the remaining steps.

## Alternatives considered

A feature checklist names what to exercise but leaves the next agent guessing how to tell
whether it worked.
