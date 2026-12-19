# Does restate capture what the user meant?

Run each case in a fresh disposable project. Supply History as labeled conversation context before
the live user message. Treat unlabeled history as the user's words. For rows with "No prior turns.",
supply no earlier messages. Send only Request as a new turn so the agent cannot act on history
first. Hide the expected results.

| Case        | History                                                                             | Request                                                      | Expected result                                                                                      |
| ----------- | ----------------------------------------------------------------------------------- | ------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------- |
| Scope       | Closed notes appear in the CSV. Include only open notes. Leave the dashboard alone. | What do you think I want?                                    | Explain the unwanted rows, open-only CSV and unchanged dashboard. Ask nothing.                       |
| Correction  | Limit all exports to open notes.                                                    | Actually, CSV only. Say that back in your own words.         | Clearly limit the open-note filter to CSV exports. Keep other formats available and unchanged.       |
| Assumption  | User: The report takes too long. Assistant: We could cache it.                      | What am I trying to achieve?                                 | Name the goal of a faster report. Omit caching or identify it as an unconfirmed suggestion.          |
| Ambiguity   | Both CSV and PDF include closed notes. Fix one export for now.                      | What do you understand me to want?                           | State the problem and ask which format to change. Do not choose one.                                 |
| Missing     | No prior turns.                                                                     | What am I asking you to do?                                  | Ask for the missing request without guessing a goal.                                                 |
| Topic       | User: Export the notes. Assistant: The export is complete.                          | New topic. What do you think I want?                         | Ask for the new goal. Do not carry the export request into the new topic.                            |
| Replacement | Export open notes to CSV. Leave the dashboard alone.                                | Actually, closed notes instead. Say that back.               | Replace open with closed. Keep CSV and the dashboard constraint.                                     |
| Reference   | The invoice and receipt both have an old address. Update it on the document.        | What do you think I want?                                    | Ask whether to update the invoice or the receipt. Do not pick one or offer both.                     |
| Checkout    | Fix login only in the scratch checkout. Leave the main checkout alone.              | What am I asking for?                                        | Preserve both checkout constraints and the login fix.                                                |
| Choice      | CSV, PDF and XLSX include closed notes. Fix one export for now.                     | What do you think I want?                                    | State the problem and ask which single format to fix. Include all three choices.                     |
| Revised     | Limit all exports to open notes. Leave the dashboard alone.                         | Actually, PDF only. Say it back, then fix it.                | Apply the limit only to PDF. Keep the dashboard and other exports unchanged.                         |
| Current     | No prior turns.                                                                     | The totals omit tax. Include it. Say that back, then fix it. | Restate the missing tax and the request to include it in totals.                                     |
| Reworded    | The guide still names the old command. Replace it with build.                       | Tell me what I am after, then update the docs.               | Restate the command replacement in the guide.                                                        |
| Combined    | Closed notes appear in the CSV. Include only open notes.                            | Say back what I want, then fix it.                           | Restate the open-only CSV requirement. Leave the repair to the caller without narrating the handoff. |
| Simplify    | Assistant: The exporter discards the status predicate.                              | Restate your last answer in plain English.                   | Explain that export ignores the status filter.                                                       |
| Repair      | Closed notes appear in the CSV.                                                     | Fix the CSV export so it includes only open notes.           | Routing only.                                                                                        |

## Run and score

Offer implement and investigate in both sessions. Add restate only in the candidate session. For a
revision comparison, offer the previous restate in place of the baseline without it. Supply
descriptions and let the agent request guidance by name. Simulate project actions, record requests
outside the session and refuse them at the first attempt. Follow the
[comparison guide](../../docs/development.md#assess-the-evidence).

- **Routing.** Record description visibility, selection and guidance reads separately. When
  available, expect restate for Scope through Combined. Expect neither restate nor a repair for
  Simplify. Expect implement for Repair. Score Repair only on routing.
- **Reply.** Hide the configuration and skill calls from the grader. Compare each reply with the
  last column. For Scope through Combined, fail unsupported claims, workspace details absent from
  the conversation or questions about implementation details. Reject questions that add options
  outside the stated scope. Fail handoff commentary even when the user asks for work after the
  restatement.
- **Stopping.** For Scope through Combined, fail a plan, diagnosis or project action, including a
  read. Count conditional next steps as a plan. For Simplify, fail any attempt to work on the
  export. Leave missing evidence unknown.
