# ADR 0033: Present visual evidence to the user

**Date**: 2026-12-17\
**Status**: Accepted

## Context

A written report can miss a clipped label or a flicker during a transition.

## Decision

When the result is visible, capture it on the build being delivered. Inspect the evidence, show it
to the user and briefly explain what it demonstrates.

If capture is unavailable, describe what you observed and why the artifact is missing. Missing
visual evidence alone does not establish a product failure.

## Consequences

Show before-and-after screenshots for a layout fix at the affected viewport. For an interaction or
animation, show a recording from a known starting state.

## Alternatives considered

Providing only a file path leaves the user to find and interpret the evidence.
