# ADR 0039: Extract a driver when setup or interaction repeats

**Date**: 2026-12-17\
**Status**: Accepted

## Context

Agents can spend time rebuilding the same setup for each journey.

## Decision

Reuse existing project tools first. When repeated work justifies upkeep, extract
a project-local driver that starts, operates or resets the application.

## Consequences

A test and a QA agent can use the same driver to seed an isolated account.
The test or agent judges whether the user achieved the goal.

## Alternatives considered

Building a driver for every application adds maintenance even for one-off checks.
