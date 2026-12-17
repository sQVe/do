# ADR 0009: Look for a simpler solution before adding code

**Date**: 2026-12-17\
**Status**: Accepted

## Context

Adding a new code branch can hide a problem caused by an obsolete rule.

## Decision

Before adding code, check whether removing or simplifying existing logic solves the
problem. Review the final diff for additions the outcome does not need.

## Consequences

The agent has to check who still depends on the old behavior before removing it.

## Alternatives considered

A deletion quota rewards smaller diffs even when the new behavior needs more code.
