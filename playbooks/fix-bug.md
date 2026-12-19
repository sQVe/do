# Fix a bug

Follow [verification](verify.md) for every check. Keep real user data unchanged.

1. Define what the user should observe under the reported conditions. Follow
   [diagnosis](diagnose.md) to trace the failure. Reuse earlier evidence if it still applies. If the
   cause remains unknown, stop before editing and return the diagnosis.
2. Choose a repeatable check for the symptom. Prefer an automated regression test. See it fail for
   the expected reason before fixing the bug. If you cannot, record the gap and proceed only if
   other evidence establishes the cause. Verification stays incomplete until the check shows the
   expected failure on the unfixed version.
3. Make the smallest change that corrects the cause across affected callers. Update affected
   journeys and checks without weakening the expected result. Change or remove a project law only
   with explicit owner approval.
4. Repeat the check and exercise the affected outcomes, including those reached through shared code.
   Run the project's required checks. For any required outcome still unproved, seek independent QA
   under the missing conditions. Report any remaining gap.
5. Have one independent reviewer check the finished diff, its effects on callers and the evidence.
   Skip independent review only for ordinary prose, formatting or purely cosmetic styling. For
   styling, show that affected controls remain visible and usable. Review agent instructions. Check
   findings yourself. Fix confirmed defects and repeat affected checks. Expand review only if the
   scope grows substantially.

After two failed repairs of the same problem, stop editing and test the assumption behind them.
Resume only if new evidence supports a different approach. Otherwise record the unresolved defect
and return to the skill for its delivery decision.
