# ADR 0059: Plan installer changes in plain TypeScript

**Date**: 2026-12-18\
**Status**: Accepted

## Context

The installer must decide which files it can safely replace.

## Decision

Use plain TypeScript functions to decide what to change from the files the
installer found. Keep filesystem access outside those functions.

## Consequences

Tests can check how the installer handles conflicts without touching user files.

## Alternatives considered

Deciding what to replace while writing files makes conflicts harder to test.
