# ADR 0041: Show that important checks detect violations

**Date**: 2026-12-17\
**Status**: Accepted

## Context

A check can pass even when the behavior it claims to protect is broken.

## Decision

For a regression test, observe the intended failure before applying the fix.
For a consequential law, show that its check catches a representative violation
in isolation.

## Consequences

An uninstall check should fail if a broken variant deletes an unrelated file
in a temporary directory. A setup error provides no such evidence.

## Alternatives considered

A passing run alone cannot distinguish a useful assertion from one that always passes.
