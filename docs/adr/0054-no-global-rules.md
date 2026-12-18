# ADR 0054: Install no global rules by default

**Date**: 2026-12-18\
**Status**: Accepted

## Context

Global instructions reach ordinary questions even when no skill applies.

## Decision

Install skills without editing global instructions. Keep each skill's scope and permissions in the
skill. Load host guidance only when a step needs it.

## Consequences

Agents rely on skill descriptions. In a small CLI trial, Codex missed the skill for "Fix login"
without a routing hint. Claude Code missed it with the hint. Antigravity loaded it both times.

## Alternatives considered

Reconsider a global routing rule only if repeated trials with real skills show that it prevents a
recurring failure.
