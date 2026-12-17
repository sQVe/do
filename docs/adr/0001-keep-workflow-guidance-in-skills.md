# ADR 0001: Keep workflow guidance in skills

**Date**: 2026-12-17\
**Status**: Accepted

## Context

Installing skills and deciding how to handle a request are separate jobs.

## Decision

Keep workflow guidance in Markdown skills. Once installed, the skills work without
calling the installer.

## Consequences

Contributors can change a playbook without rebuilding the installer.

## Alternatives considered

A CLI could direct each step, but every harness would then need that executable
at task time.
