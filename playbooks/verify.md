# Verify an outcome

1. Name the starting state, conditions and expected result. If `verification/README.md` lists a
   matching journey, use it. Otherwise use existing tests and documented commands.
2. Choose the cheapest reliable check, including the time to read its output. At equal cost, prefer
   an automated comparison. Confirm the build and environment match the request.
3. Inspect setup, the check and cleanup for side effects. Run only known read-only steps directly on
   the requested system. If a step might change state or its effects are unknown, use an isolated
   instance and disposable data. Even opening a draft can trigger a save. If you cannot isolate the
   step, skip it and report the gap.
4. Observe the outcome directly. Compare each observed result with the expected result. If the
   reported status conflicts with the evidence, resolve the conflict or report `unverified`. If
   setup fails or the required platform is unavailable, report `unverified`.
5. Inspect and save the tested revision, observations and relevant logs outside temporary resources
   before cleanup. For visible results, capture and inspect a screenshot or recording, then show it
   to the user. If capture is unavailable, report the observation and the evidence gap. Missing
   capture alone does not mean the product failed.
6. Keep each temporary resource until the last check that needs it. For example, inspect session
   state before closing the browser. Clean up even if a check fails or the run stops early. Remove
   only temporary resources this run created. Confirm the saved evidence remains readable.

**Reply** Report `verified`, `failed` or `unverified` for the conditions tested. Give the revision,
evidence and the first mismatch, if any. Name any skipped steps and the systems or data left
untouched. Explain what remains unverified, why and what would close the gap.
