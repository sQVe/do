---
name: investigate
description: >-
  Use when the user asks why something fails or wants to verify that it works. Report findings and
  evidence without changing the project or real user data.
---

# Investigate

Choose the outcome the user asked for. If they want a change, return that request to the caller
before starting an investigation.

- "Why does login fail?" Follow [diagnosis](playbooks/diagnose.md) to explain the cause or say what
  remains unknown.
- "Verify login." Follow [verification](playbooks/verify.md) to report what happened. Stop at the
  verdict unless the user also asked why.

Keep the repository unchanged. Run steps that write files, including setup and builds, in a
disposable copy outside the repository. Keep evidence outside the copy. If you cannot isolate a
step, skip it and report the gap.

Return the findings to the caller and stop. Do not fix the problem, publish changes or start another
workflow.
