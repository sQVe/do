# ADR 0065: Bind replay to the reviewed evidence

**Date**: 2026-12-18\
**Status**: Accepted

## Context

A saved verdict can outlive the trial or grading rules that justified it.

## Decision

Version saved records. Check trial identity, build, prompt and rubric on replay. Bind each review to
the digest of the observations and reply. Grade without rewriting the source evidence.

## Consequences

A mismatch leaves the result unscored. Changed evidence needs a fresh review. Reproducing older
results can require the archived reader that understands them.

## Alternatives considered

Matching reviews by case name would let one repeat inherit a verdict from another.
