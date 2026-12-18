# ADR 0034: Review changes that can affect behavior

**Date**: 2026-12-17\
**Status**: Accepted

## Context

The author can overlook the same failure in both the implementation and its tests.

## Decision

Review the finished diff once. Skip independent review only if the entire diff
is ordinary prose, formatting or purely cosmetic styling. For styling, show
visual evidence that affected controls remain visible and usable.

Also review instructions that agents follow and refactorings of shared code.
When in doubt, review.

## Consequences

The same rule applies to `implement`, `full-stop` and `full-send`.
Project requirements still apply.

## Alternatives considered

A line limit could exempt a one-line change to an authorization check.
