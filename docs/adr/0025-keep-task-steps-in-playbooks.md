# ADR 0025: Keep task-specific steps in playbooks

**Date**: 2026-12-17\
**Status**: Accepted

## Context

An agent fixing a bug has no use for instructions on restructuring code.

## Decision

Give each kind of work a playbook. The skill uses one line to say when to read it.
The playbook owns the steps. For example, the refactoring playbook starts by
examining the structure of the code.

## Consequences

Adding performance investigation takes one playbook and one selection line.
Removing it reverses those two edits.

## Alternatives considered

Putting every procedure in the entry skill would make unrelated tasks load it too.
