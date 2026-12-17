# ADR 0019: Name the installer `do-skills`

**Date**: 2026-12-17\
**Status**: Accepted

## Context

Bash and Zsh treat `do` as a shell keyword and reject `do install`.

## Decision

Name the installer executable `do-skills`. Keep `do` as the project name and `/do` as the skill.

## Consequences

Users have a separate command to remember, but its name tells them what it manages.

## Alternatives considered

`do-cli` also avoids the keyword, but gives no hint that the command manages skills.
