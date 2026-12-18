# ADR 0019: Name the installer `sakto`

**Date**: 2026-12-18\
**Status**: Accepted

## Context

The old name `do` was hard to search for. Bash and Zsh also treat `do` as a shell keyword, so users
could not run `do install`.

## Decision

Use `sakto` for both the project and the installer executable.

## Consequences

Users can run `sakto install` in Bash and Zsh without a shell keyword conflict.

## Alternatives considered

Adding a suffix to the command would leave users with two names to remember.
