# ADR 0016: Distribute skills through a dedicated installer

**Date**: 2026-12-17\
**Status**: Accepted

## Context

Different harnesses and accounts look for skills in different places.

## Decision

Ship a small CLI with `sakto` to install, check, update and remove its skills.

## Consequences

Users get the same setup across machines. We need to track which files belong to `sakto` so updates
and removal preserve user files.

## Alternatives considered

Personal dotfiles would tie setup to one environment. Putting installation in Stomme would make a
development tool responsible for distributing skills.
