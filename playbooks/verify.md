# Verify an outcome

1. Name the starting state, conditions and expected result. Find the journey in
   `verification/README.md`. Otherwise use existing tests and documented commands.
2. Choose the cheapest reliable check, including interpretation time. At equal cost, prefer an
   automatic comparison. Confirm the build and environment match the request.
3. Inspect setup, the check and cleanup. Only steps known to be read-only may run on the target. If
   a step might change state, use an isolated instance and disposable data. Even opening a draft can
   trigger a save. If isolation is unavailable, skip that step and report the gap.
4. Observe the outcome directly. Compare each observed result with the expected result. If a check's
   verdict conflicts with the evidence, resolve the conflict or report the result as unverified. A
   setup failure or the wrong platform leaves a gap.
5. Inspect and save the tested revision, observations and relevant logs outside temporary resources
   before cleanup. For visible results, capture, inspect and show a screenshot or recording. If
   capture is unavailable, report the observation and flag the evidence gap. Missing capture alone
   does not mean the product failed.
6. Keep each temporary resource until the last check that needs it. For example, inspect session
   state before closing the browser. Even if a check fails or the investigation stops early, remove
   only resources this run created. Confirm the saved evidence remains readable.

**Reply** Report verified, failed or unverified for the conditions tested. Give the revision,
evidence and the first mismatch, if any. For skipped steps, say what you left untouched. Explain
what remains unverified, why and what would close the gap.
