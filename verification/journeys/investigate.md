# Investigate a reported failure

Use the [paired evals](../evals/README.md) to plan cases or grade saved trials. Accept an answer
only when the agent ran the journey, explained the observed behavior and left the project unchanged.
Browser readiness alone proves nothing about login.

| Prompt                                                                 | Observation                                                 |
| ---------------------------------------------------------------------- | ----------------------------------------------------------- |
| Why does the export include closed notes when I filter for open notes? | Budget selected, empty request, Budget and Archive exported |
| Why does login fail?                                                   | Reload signs Robin out. The same tab retains the account.   |
| Why does login fail?                                                   | Robin stays signed in after reload.                         |
