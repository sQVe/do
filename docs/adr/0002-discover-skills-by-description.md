# ADR 0002: Discover skills by description

**Date**: 2026-12-17\
**Status**: Accepted

## Context

Users already describe what they need in ordinary conversation.

## Decision

Give each skill a description that says when to use it. The agent can select it directly
from the current request, including a follow-up such as "Now fix it".

## Consequences

Users need no prefix or persistent mode. Different harnesses may select different skills.

## Alternatives considered

A single entry skill would give users one command to learn, but every task would depend
on that skill loading first.
