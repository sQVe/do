# ADR 0004: Choose a playbook by the requested outcome

**Date**: 2026-12-17\
**Status**: Accepted

## Context

"Why does login fail?" and "Fix login" describe the same symptom. One calls for an
explanation. The other needs evidence that login works again.

## Decision

The entry skill chooses the playbook whose stopping point matches the user's goal.

## Consequences

Users can state their goal in their own words. An ambiguous goal may need clarification.

## Alternatives considered

Asking users to name a playbook would make them learn the available workflows.
