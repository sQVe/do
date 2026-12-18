# Explain a failure

1. Identify the first point where the reported behavior differs from what the user expected. Use
   [verification](verify.md) to check the symptom under the reported conditions.
2. Trace the failing step through the relevant code or logs. Look for an observation that
   distinguishes the suspected cause from another plausible explanation. Use a focused check when
   the available evidence cannot distinguish them.
3. Explain how the cause produces the observed failure. Cite the evidence for that connection. A
   failed check alone establishes the symptom. If the cause is uncertain, separate what you observed
   from what you suspect and name the smallest check that would settle it.

If the problem does not reproduce, state which conditions you tested. Use any other available
evidence before concluding that the cause is unknown.
