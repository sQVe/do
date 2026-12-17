# ADR 0027: Give full-stop and full-send separate skills

**Date**: 2026-12-17\
**Status**: Accepted

## Context

Both requests include monitoring. Only one authorizes a merge.

## Decision

State the permission and stopping point in each entry skill. `full-stop` hands
a mergeable PR to the user and never merges. `full-send` may merge once review
and checks pass. Both reuse implementation and monitoring.

## Consequences

The agent can recover the intended stopping point from the selected skill.
It still needs the current request to establish permission.

## Alternatives considered

A single delivery skill would need to distinguish the two permissions on every run.
