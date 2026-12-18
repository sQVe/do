# Verification

Use the [investigate journey](journeys/investigate.md) to review an answer about login or export.
Use the [evals](evals/README.md) to compare skill revisions after changing a skill, linked guidance
or CLI setup. Planning, smoke checks and replay require no model sessions.

Follow [development setup](../docs/development.md) before running checks. Use disposable profiles
and synthetic projects. Save private evidence outside Git, close browsers and remove temporary
projects after the final check. Reopen the saved evidence after cleanup.

For the retired cross-02 study, use `git archive befcf1d -- verification/experiments/cross-02`. The
original experiment.tar.gz has SHA-256
`da75983c78b43f60678281dbfaded4dfb6473b82885b47d266462c5b7ffe6476`. Its three invocation conditions
answer a different question from revision comparisons.
