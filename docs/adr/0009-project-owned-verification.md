# ADR 0009: Keep verification guidance in the project

**Date**: 2026-12-17\
**Status**: Accepted

## Context

How to start an application, prepare data and observe a result changes with the
application.

## Decision

The project owns its verification instructions and scripts. `do` guides agents in
discovering, creating and using them.

## Consequences

The project can update its checks alongside the behavior they cover. A new project may
need to establish those checks first.

## Alternatives considered

Keeping project recipes in `do` would separate them from the changes that can break them.
