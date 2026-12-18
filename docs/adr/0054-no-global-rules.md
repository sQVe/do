# ADR 0054: Install no global rules by default

**Date**: 2026-12-18\
**Status**: Accepted

## Context

Global instructions reach ordinary questions even when no skill applies.

## Decision

Install skills without editing global instructions. Keep each skill's scope
and permissions in the skill. Load host guidance only when a step needs it.

## Consequences

Agents must recognize requests from skill descriptions. Test this across harnesses.

## Alternatives considered

Consider a short global rule only if it reliably prevents a recurring failure
in those tests.
