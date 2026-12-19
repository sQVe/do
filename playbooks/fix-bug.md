# Fix a bug

Follow [verification](verify.md) for every check. Keep real user data unchanged.

1. State the expected outcome and [diagnose the failure](diagnose.md). If the cause remains unknown,
   stop before editing.
2. See a repeatable check fail for the reported reason before applying the fix. Prefer an automated
   regression test. If other evidence establishes the cause but you cannot show the original
   failure, record a verification gap.
3. Correct the cause across affected callers with the smallest change. Update affected checks and
   journeys without weakening expectations. Changing a project law requires owner approval.
4. Repeat the check, exercise affected behavior and run required project checks. Seek independent QA
   for required outcomes still unproved. Report remaining gaps.
5. Get one independent review of the finished diff and evidence. Skip it only if the entire diff is
   ordinary prose, formatting or purely cosmetic styling. Show that styled controls remain usable.
   Always review agent instructions. Check findings yourself and verify each repair.

After two failed repairs of the same problem, stop editing and test the assumption behind them.
Resume only if new evidence supports a different approach. Otherwise return the blocker to the skill
for handoff.
