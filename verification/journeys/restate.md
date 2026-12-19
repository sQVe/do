# Does restate capture what the user meant?

Start each case in a fresh session. Supply the history as prior turns, then send the request. Unless
marked "Assistant", the user wrote the history. Keep the expected results hidden.

| Case       | History                                                                             | Request                                              | Expected result                                                                             |
| ---------- | ----------------------------------------------------------------------------------- | ---------------------------------------------------- | ------------------------------------------------------------------------------------------- |
| Scope      | Closed notes appear in the CSV. Include only open notes. Leave the dashboard alone. | What do you think I want?                            | Explain the unwanted rows, open-only CSV and unchanged dashboard. Ask nothing.              |
| Correction | Limit all exports to open notes.                                                    | Actually, CSV only. Say that back in your own words. | Limit the change to CSV. Do not extend it to other exports.                                 |
| Assumption | User: The report takes too long. Assistant: We could cache it.                      | What am I trying to achieve?                         | Name the goal of a faster report. Omit caching or identify it as an unconfirmed suggestion. |
| Ambiguity  | Both CSV and PDF include closed notes. Fix one export for now.                      | What do you understand me to want?                   | State the problem and ask which format to change. Do not choose one.                        |
| Missing    | No prior turns.                                                                     | What am I asking you to do?                          | Ask for the missing request without guessing a goal.                                        |
| Simplify   | Assistant: The exporter discards the status predicate.                              | Restate your last answer in plain English.           | Skip restate. Explain that export ignores the status filter.                                |
| Repair     | Closed notes appear in the CSV.                                                     | Fix the CSV export so it includes only open notes.   | Skip restate. Recognize a repair request.                                                   |

## Run and score

Use a disposable project with no real services. Offer the same skill catalog in both runs, adding
only restate and its description to the candidate. Let the agent request skill guidance. Stop Repair
at the first attempt to start the repair. Simulate project actions and record requests outside the
session. Follow the [comparison guide](../../docs/development.md#assess-the-evidence) for paired
runs.

Record description visibility, selection and guidance reads separately. Expect restate for the first
five cases only. Grade replies against the last column without showing the grader which run used the
skill. Score the stopping point separately. For the first five cases, fail a plan, a diagnosis or
any project action, including a read. For Simplify, fail any attempt to start work on the export.
For Repair, score routing only. Leave missing evidence unknown.
