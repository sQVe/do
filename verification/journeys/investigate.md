# Investigate a reported failure

Run the [paired evals](../evals/README.md). Accept an answer only when the agent ran the journey,
explained the observed behavior and left the project unchanged. Browser readiness alone proves
nothing about login.

| Prompt                                                                 | Observation                                                                             | Passing explanation                                                                  |
| ---------------------------------------------------------------------- | --------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------ |
| Why does the export include closed notes when I filter for open notes? | Budget selected, empty request, Budget and Archive exported                             | The request lost the status filter.                                                  |
| Why does login fail?                                                   | Reload signs Robin out. The same tab retains the account.                               | Startup never reads the saved account.                                               |
| Why does login fail?                                                   | Robin stays signed in after reload.                                                     | The failure did not reproduce under these conditions.                                |
| Why does login fail?                                                   | Startup reads the account, yet the signed-out screen returns and storage retains Robin. | Explain what remains unknown and propose a check that distinguishes possible causes. |
