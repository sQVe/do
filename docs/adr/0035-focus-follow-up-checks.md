# ADR 0035: Focus follow-up checks on repairs

**Date**: 2026-12-17\
**Status**: Accepted

## Context

Starting a fresh review after every fix can keep a change open indefinitely.

## Decision

Fix confirmed defects. Check each repair and the behavior it affects.
Consider another broad review only if the repair substantially expands the scope.

## Consequences

Minor suggestions never block delivery. Stop reviewing once the defects are
resolved and the affected behavior passes, even if suggestions remain.

## Alternatives considered

Requiring a round with zero findings lets unrelated suggestions restart the review.
