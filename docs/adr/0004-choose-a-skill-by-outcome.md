# ADR 0004: Choose a skill by the requested outcome

**Date**: 2026-12-17\
**Status**: Accepted

## Context

"Why does login fail?" and "Fix login" describe the same symptom.

## Decision

Before acting, check that the skill ends where the user wants to stop. If it does not, choose the
right skill or answer directly.

## Consequences

"Explain full send" calls for an explanation. The agent leaves the repository untouched.

## Alternatives considered

Matching keywords alone could turn a question about a workflow into a request to run it.
