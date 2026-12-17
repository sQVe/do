# ADR 0011: Keep verification guidance in the project

**Date**: 2026-12-17\
**Status**: Accepted

## Context

Steps to start an application, prepare data and observe results change with the
application.

## Decision

The project owns its verification instructions and scripts. `do` guides agents in
discovering, creating and using them.

## Consequences

The project can update its checks alongside the behavior they cover. A new project may
need to set up those checks first.

## Alternatives considered

Keeping project instructions in `do` would separate them from the code changes that can
break them.
