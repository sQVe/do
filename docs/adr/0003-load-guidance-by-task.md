# ADR 0003: Load guidance by task

**Date**: 2026-12-17\
**Status**: Accepted

## Context

Investigating a login failure and fixing it can start with the same symptom. The first
request may end with an explanation. The second needs evidence that login works again.
A single checklist for both makes it easy to start editing during an investigation.

## Decision

- The entry skill chooses a playbook based on the outcome the user asked for.
- The playbook describes the steps, the evidence needed and when to stop.
- A principle guides a choice that recurs across playbooks. Keep it in one place and
  have each relevant playbook point to it when the choice arises.

Keep guidance local to one playbook until another needs it. The agent reads the
selected playbook and the principles that apply to the task.

## Consequences

A contributor can change how a task ends without changing how users invoke `do`.
A missed reference can leave the agent without guidance. Check the first action and
the final result when trying a playbook on a real request.

## Alternatives considered

Loading every procedure up front would avoid missed references, but each task would
carry instructions for unrelated work. A separate command for each playbook would
make users learn the routing rules themselves.
