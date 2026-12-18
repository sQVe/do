# ADR 0060: Run the full check before each commit

**Date**: 2026-12-17\
**Status**: Accepted

## Context

Agents work here under several harnesses. A check that lives in one harness does not run for the
others, and CI reports a broken commit only after a push.

## Decision

Git pre-commit and pre-merge-commit hooks run `pnpm run check` through `mise exec` on the staged
files. `pnpm install` installs the hooks through the `prepare` script.

## Consequences

Each commit waits for a clean install from the staged lockfile and the full check. Unstaged edits
and ignored files cannot hide a missing file. CI still checks the result because contributors can
bypass local hooks.

## Alternatives considered

Checking only staged files skips the type check and tests. A harness hook covers one harness only.
