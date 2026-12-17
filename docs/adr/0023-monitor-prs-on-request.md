# ADR 0023: Make PR monitoring opt-in

**Date**: 2026-12-17\
**Status**: Accepted

## Context

CI and reviewer feedback can take longer than the change itself.

## Decision

Stop at publication unless the user asks the agent to follow the PR or merge it.
Report any pending checks at handoff.

## Consequences

Review can start while CI runs. A later failure may need a follow-up request.

## Alternatives considered

Waiting for green CI by default would delay every handoff with pending checks.
