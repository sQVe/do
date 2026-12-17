# ADR 0017: Use Stomme for the TypeScript installer

**Date**: 2026-12-17\
**Status**: Accepted

## Context

The installer needs a consistent way to build, test and check TypeScript changes.

## Decision

Use Stomme to manage the TypeScript conventions and project checks for the installer.

## Consequences

Contributors can reuse shared tooling. We take on Stomme updates and must check how they affect the
project.

## Alternatives considered

Maintaining a separate setup would duplicate the conventions we already use elsewhere.
