# ADR 0001: Start with skills only

**Date**: 2026-12-17\
**Status**: Accepted

## Context

Agents already have tools to read code, make changes and run checks. A separate CLI
would give contributors another interface to maintain and users another tool to install.

## Decision

Write `do` as Markdown skills that use the tools available in the host and the project.
Add a command only when a concrete failure shows what it could reliably check or prevent.

## Consequences

Contributors can try a change to the instructions without building or installing a CLI.
Agents can still skip a step or interpret it differently. Check what they did and what
result they produced before deciding whether to add tooling.

## Alternatives considered

A CLI could enforce the order of steps. We would have to commit to that order before
we know which steps agents skip and what happens when they do.
