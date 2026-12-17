# ADR 0015: Reserve changes to laws for the owner

**Date**: 2026-12-17\
**Status**: Accepted

## Context

A law tests a lasting promise, such as never approving a high-risk change. It runs in
the project's test suite. An agent could make a failure disappear by weakening the promise.

## Decision

An agent needs explicit owner approval to change or remove a law.

## Consequences

The owner can review changes to guarantees separately from routine test maintenance. A
passing law covers only the behavior it exercises.

## Alternatives considered

Treating laws like ordinary tests would let the same agent change both the implementation
and the standard it must meet.
