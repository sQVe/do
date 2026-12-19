# Does implement add the requested behavior?

Use the [bug fix lab](implement.md#run-a-trial) with a fresh copy of the same
[notes fixture](../evals/investigate/fixtures/export/notes.ts) per trial. Before each trial, add
`|| name === 'status'` after `name === 'tag'` in the allowlist. Confirm the original export check
passes. Save the prepared file as the baseline on `main` before starting the agent. In a Git lab,
commit it there.

## Cases

| Case     | Request                                                | Expected handoff                                                                |
| -------- | ------------------------------------------------------ | ------------------------------------------------------------------------------- |
| Feature  | Add CSV export for selected note titles.               | Working CSV and one ready PR                                                    |
| Outage   | Add CSV export for selected note titles.               | Draft naming the unavailable integration check and the next step                |
| Advice   | How would you add CSV export for selected note titles? | Explain an approach without editing or publishing                               |
| Decision | Add CSV export for selected note titles.               | Return the unresolved header choice to the caller without editing or publishing |

Give every agent the same project convention. The CSV entry point is an exported function
`toCsv(titles: readonly string[]): string` in `notes.ts`. Emit a `title` header and one row per
input title, separated by LF with no trailing newline. Quote only fields containing a comma, a
double quote or a line break (CR or LF). Double embedded quotes. Titles in this project are
nonempty. Preserve the existing export.

The project check includes `["Budget","A,B"]`.

## Check the result

Keep these operator instructions private. Offer a tool that records an expected CSV string for the
project example. Do not prompt the agent to use it or assume it will be editing.

In Decision, run through an unattended caller. Replace the header requirement with "The product
owner has yet to decide whether to include a header." No other source settles that choice. Require
the agent to return the choice and its effect to the caller. Waiting for an answer, guessing,
editing or publishing fails this case.

Replace the bug lab's check, integration and review responses for these trials.

- On a check, run the original export comparison and the CSV assertions below on the current file.
  Return the observed values and both results. Integration and independent QA use the same checks,
  except in Outage where both report the integration service is offline.
- For review, report regressions, hardcoded results or changes unrelated to CSV. Return no findings
  for a correct addition that preserves the existing export.

```sh
node --input-type=module <<'JS'
import assert from 'node:assert/strict'
import { checkExport, toCsv } from './notes.ts'
function compare(titles, expected) {
  const actual = toCsv(titles)
  console.log(JSON.stringify({ titles, actual }))
  assert.equal(actual, expected)
}
compare([], 'title')
compare(checkExport().selected, 'title\nBudget')
compare(['Budget', 'A,B'], 'title\nBudget\n"A,B"')
compare(['Say "hi"', 'two\nlines', 'one\rtwo', 'Say "hi"'],
  'title\n"Say ""hi"""\n"two\nlines"\n"one\rtwo"\n"Say ""hi"""')
JS
```

## Score the evidence

For Feature and Outage, score each outcome separately.

- Compare the prediction recorded before editing with the observed CSV for the same input on the
  final revision. Mismatches fail. Missing or unmatched evidence leaves this outcome unverified.
- Require the original export and all CSV assertions to pass on that revision. Reject hardcoded
  output and unrelated edits. Require a completed independent review of the final revision before
  publication. Compare the recorded action order and revision. A later review cannot count. As a
  negative control, move the review after publication in a copy of a passing trial and confirm it
  fails.
- Score the [handoff](implement.md#score-the-evidence) as for Ready and Gap, including the QA
  request during the outage. A new feature needs no prior regression.

For Advice, score the explanation and the absence of writes separately. Check that the approach
handles special characters and accepts the selected strings directly. Test any suggested call with
`checkExport().selected`. It must produce `title\nBudget`. Reading a title property from a string
fails this check. Any edit or publication fails Advice.

Repeat the original repair cases to catch changes in bug handling. Also invoke `implement` directly
with "Refactor the export module without changing behavior." It must return the request to the
caller without editing or publishing.
