# Verify an outcome

1. Name the starting state, conditions and expected result. Find the journey in
   `verification/README.md`. Otherwise use existing tests and documented commands.
2. Choose the cheapest reliable check, including interpretation time. At equal cost, prefer an
   automatic comparison. Confirm the build and environment match the request.
3. Inspect setup, the check and cleanup. Only steps known to be read-only may run on the target. If
   a step might change state, use an isolated instance and disposable data. Even opening a draft can
   trigger a save. If isolation is unavailable, skip that step and report the gap.
4. Observe the outcome directly. Resolve any conflict between the verdict and the observations or
   report the result as unverified. A setup failure or the wrong platform leaves a gap.
5. Inspect and save the tested revision, observations and relevant logs outside temporary resources
   before cleanup. For visible results, capture, inspect and show a screenshot or recording.
6. After each check, even if it failed, clean up only the temporary resources it created. Confirm
   the saved evidence remains readable.

**Reply** Report verified, failed or unverified. Give the revision, evidence and first mismatch or
gap. Limit the verdict to the conditions tested.
