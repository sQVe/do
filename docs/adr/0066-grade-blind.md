# ADR 0066: Grade explanations without revealing the revision

**Date**: 2026-12-18\
**Status**: Accepted

## Context

Two answers can cite the same observations but differ in whether the claimed cause follows. Knowing
which answer came from the proposed change can bias that judgment.

## Decision

Apply deterministic checks to observable requirements. Give the reviewer the rubric, reply and
observations under an opaque trial ID. Withhold the plan, revision labels and order until the
reviewer records a decision and reason.

## Consequences

An unsupported explanation can fail even with a valid journey. Answers awaiting judgment stay
pending.

## Alternatives considered

Scoring by keywords rewards naming a likely cause even when the evidence leaves several explanations
open.
