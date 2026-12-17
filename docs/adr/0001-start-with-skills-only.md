# ADR 0001: Start with skills only

**Date**: 2026-12-17\
**Status**: Accepted

## Context

The first question for do is whether an agent can pick the right approach and show that its
work solves the problem. We can test that with the tools the agent already has.

## Decision

Start with Markdown skills. A playbook describes how to handle one kind of task and when to
stop. A principle guides a decision shared by several tasks. Keep guidance in the playbook
until another task needs it.

## Consequences

Contributors can try a change to the instructions without building or installing a CLI.
Agents can still skip a step or interpret it differently. Check what they did and what
result they produced before deciding whether to add tooling.

## Alternatives considered

Starting with a CLI would let us enforce a fixed rule, but would also commit us to an
interface before we know which operations need it. Revisit this when a concrete failure
shows what a tool could reliably check or prevent.
