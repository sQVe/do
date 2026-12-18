# ADR 0058: Refuse installation conflicts

**Date**: 2026-12-18\
**Status**: Accepted

## Context

A skill name may already belong to another tool. Users may also edit installed files.

## Decision

Track which files `do-skills` installed and whether they changed. Before
writing, stop and report conflicts with unrelated files, links owned by other tools or local
edits. Uninstall removes only unchanged files owned by `do-skills`.

## Consequences

If Fyr owns `full-send`, the user must resolve that conflict before installing it.

## Alternatives considered

Replacing a whole directory by name could erase unrelated work.
