# ADR 0057: Install self-contained skills

**Date**: 2026-12-18\
**Status**: Accepted

## Context

Links outside a skill can resolve differently across harnesses. In a CLI trial,
links inside a self-contained skill worked without the source checkout. Codex,
Claude Code and Antigravity each followed links from a test skill to a playbook
and then to a principle.

## Decision

Copy each skill with its supporting files. Use relative links that work in
both the checkout and the installed skill, including links inside playbooks.

## Consequences

Installed skills can share a source file while keeping separate copies on disk.
Moving the checkout leaves those copies usable.

## Alternatives considered

A shared installation directory would require each skill to find files outside its folder.
