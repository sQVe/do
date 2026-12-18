# Verify an outcome

1. State what the user should observe, from which starting state and under which conditions. Find
   the matching journey in `verification/README.md`. If it is missing, use existing tests and
   documented commands that exercise the outcome.
2. Choose the cheapest reliable check, including the cost of interpreting each run. At equal cost,
   prefer an automatic comparison. Check that the build and environment match the claim.
3. Inspect the check, setup and cleanup before running them. Only steps known to be read-only can
   run directly against the target. If a step might change state, use an isolated instance and
   disposable data. If you cannot isolate it, skip it and report the gap.
4. Exercise the outcome and inspect the evidence. Compare the observed result with the expected one.
   A setup failure or a check on a different platform leaves the requested outcome unverified. If a
   verdict contradicts the observations, resolve the discrepancy or report it as a gap.
5. Preserve evidence with the tested revision. For visible results, capture, inspect and show the
   relevant screenshot or interaction recording when available. Clean up only what this run created,
   even if a check failed. Check that the evidence remains readable.
6. Return the result and supporting observations. For a failure, identify the first mismatch. For a
   gap, say what remains unverified and why. Limit the conclusion to what the check covered.
