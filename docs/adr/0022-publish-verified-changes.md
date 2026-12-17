# ADR 0022: Publish verified changes for review

**Date**: 2026-12-17\
**Status**: Accepted

## Context

Users review changes on GitHub. Asking for a PR after every fix adds an extra step.

## Decision

By default, the implementation workflow opens a pull request ready for review
after verifying a fix, feature or refactoring. Honor requests to keep work local.

## Consequences

"Fix login" includes a PR link and evidence that sign-in works again. If the agent
cannot verify the fix, it reports the gap and cannot claim the change is ready.

## Alternatives considered

Stopping locally avoids notifications and CI costs but leaves publication to the user.
