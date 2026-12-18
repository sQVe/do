# Explain a failure

Use [verification](verify.md) for the reported symptom and every focused check.

1. Find the first mismatch. Before cleanup, inspect the failing run and save the logs or state you
   need to trace it.
2. Trace the mismatch through the code. What observation would distinguish two plausible causes? Run
   a focused check if the evidence cannot tell them apart.
3. If the failure does not reproduce, check the available logs and state which conditions you tried.

For example, login succeeds but the sign-in button returns after reload. Check whether the account
is still stored. If it is, trace how startup restores the signed-in view.

**Reply** Give the first mismatch and the evidence connecting it to the cause. If the cause is
unknown, separate observations from hypotheses and name the smallest check that would settle it.
