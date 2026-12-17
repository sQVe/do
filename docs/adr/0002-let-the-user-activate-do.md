# ADR 0002: Let the user activate do

**Date**: 2026-12-17\
**Status**: Accepted

## Context

When an agent takes the wrong first step, it can be hard to tell whether it missed the
skill or chose the wrong playbook. The prototype needs to distinguish those failures.

## Decision

For the first prototype, the user explicitly invokes do with a goal. The entry skill
chooses a playbook from the request and reads the principles that apply. The user does
not need to name the playbook or list the steps.

## Consequences

A trial can check whether the host loaded the entry skill, then whether the agent chose
the right first action. Each host may handle invocation differently. Test follow-up
messages and context compaction before promising that one invocation lasts a conversation.

## Alternatives considered

An always-loaded rule could start do automatically. It would also affect unrelated
requests and make it harder to isolate routing mistakes. Revisit automatic activation
after the same requests work reliably with explicit invocation.
