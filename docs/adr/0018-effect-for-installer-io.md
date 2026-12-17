# ADR 0018: Use Effect for installer I/O

**Date**: 2026-12-17\
**Status**: Accepted

## Context

A missing file and a file the installer cannot read require different responses.
Treating both as absent could overwrite a user's settings.

## Decision

Use Effect's built-in filesystem service and typed errors for installer I/O.
Keep decisions about what to change in plain TypeScript functions.

## Consequences

Callers can distinguish expected failures. Contributors need to understand Effect
where the installer interacts with the filesystem.

## Alternatives considered

Direct filesystem calls would save a dependency but leave us to model failures
and isolate I/O in tests ourselves.
