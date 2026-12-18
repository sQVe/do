# ADR 0057: Install self-contained skills

**Date**: 2026-12-18\
**Status**: Accepted

## Context

Links outside a skill can resolve differently across harnesses. In a CLI trial,
links inside a self-contained skill worked without the source checkout. Codex,
Claude Code and Antigravity each followed links from a test skill to a playbook
and then to a principle.

## Decision

In the checkout, link each skill's `playbooks/` and `principles/` directories
to the shared sources. At installation, copy their contents into the skill.
Use the same relative paths in both places.

## Consequences

A skill can link to `playbooks/fix.md`, which can link to `../principles/check.md`.
Moving the checkout leaves the installed copies usable.

## Alternatives considered

A shared installation directory would require each skill to find files outside its folder.
