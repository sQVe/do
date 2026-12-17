# ADR 0002: Let the user activate `do`

**Date**: 2026-12-17\
**Status**: Accepted

## Context

When an agent takes the wrong first step, it can be hard to tell whether it missed the
skill or chose the wrong playbook. Each failure needs a different fix.

## Decision

The user explicitly invokes `do` with a goal. Once invoked, `do` chooses a playbook from
the request. The user does not need to name the playbook or list its steps.

## Consequences

The user controls when `do` takes part in a conversation. Each host may handle invocation
differently. When a request goes wrong, first check whether the host loaded `do`, then
check which playbook the agent chose.

## Alternatives considered

An always-loaded rule could start `do` automatically. It would also affect unrelated
requests and make it harder to isolate routing mistakes. Revisit automatic activation
after the same requests work reliably with explicit invocation.
