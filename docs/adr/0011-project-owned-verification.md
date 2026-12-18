# ADR 0011: Keep verification guidance in the project

**Date**: 2026-12-17\
**Status**: Accepted

## Context

Steps to start an application, prepare data and observe results change with the application.

## Decision

The project owns its verification instructions and scripts. Its journey index lists the goals it
covers, what affects them and how to check them. Include indirect effects through shared code.
`sakto` helps agents find, create and use this guidance.

## Consequences

For example, the project can tell agents that a change to shared storage affects both the hosted app
and its offline version.

## Alternatives considered

Keeping project instructions in `sakto` would separate them from the code changes that can break
them.
