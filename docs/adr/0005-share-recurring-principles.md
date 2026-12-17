# ADR 0005: Share principles when decisions must stay consistent

**Date**: 2026-12-17\
**Status**: Accepted

## Context

A principle helps an agent choose between plausible actions.

## Decision

Name a decision the principle changes. If none comes to mind, drop it. Keep it
in the playbook until maintaining separate copies could lead to conflicting choices.
Then share one definition.

## Consequences

For example, both a bug fix and a refactoring may call for deleting an obsolete
check before adding a new one. Both can refer to the same principle.

## Alternatives considered

Counting references alone would split out advice even when the choices can evolve separately.
