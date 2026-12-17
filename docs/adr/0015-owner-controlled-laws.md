# ADR 0015: Reserve changes to laws for the owner

**Date**: 2026-12-17\
**Status**: Accepted

## Context

A law states a lasting guarantee, such as never approving a high-risk change. The project checks it
in its test suite. An agent could make a failing check pass by weakening the guarantee.

## Decision

An agent needs explicit owner approval to change or remove a law.

## Consequences

The owner can review changes to guarantees separately from routine test maintenance. A passing check
covers only the cases it exercises.

## Alternatives considered

Treating laws like ordinary tests would let the same agent change both the implementation and the
standard it must meet.
