# ADR 0056: Install explicitly from a local checkout

**Date**: 2026-12-18\
**Status**: Accepted

## Context

Editing a skill during development should leave installed workflows unchanged.

## Decision

Run `do-skills install` from the local checkout on each machine. Run it again
to update the installation. Repeating it with unchanged inputs has no effect.

## Consequences

Users control when updates take effect and must update each machine separately.

## Alternatives considered

Live links to the checkout would expose unfinished edits immediately.
