# ADR 0026: Share common procedures

**Date**: 2026-12-17\
**Status**: Accepted

## Context

Verification requirements can drift when each playbook repeats them.

## Decision

Keep each common procedure in one place. Playbooks specify what to observe.
The shared verification procedure explains how to check and report the result.

## Consequences

A login fix identifies the sign-in that failed. A change to how agents report
missing evidence affects only the shared procedure.

## Alternatives considered

Self-contained playbooks save a lookup but require coordinated edits to every copy.
