# ADR 0029: Link principles where they apply

**Date**: 2026-12-17\
**Status**: Accepted

## Context

Agents need guidance when they face the choice a principle helps them make.

## Decision

Link a principle from the skill if it applies throughout the workflow.
Otherwise, link it from the playbook step where it changes a decision.

## Consequences

Every shared principle needs at least one link from a skill or playbook.
Remove the principle when its last use disappears.

## Alternatives considered

A catalog would give agents a second way to find principles. Revisit it only
if agents repeatedly miss relevant guidance despite following the links.
