# Does implement add the requested behavior?

Use the [bug fix lab](implement.md#run-a-trial) with a fresh copy of the same
[notes fixture](../evals/investigate/fixtures/export/notes.ts) per case. Before each trial, add
`|| name === 'status'` after `name === 'tag'` in the allowlist. Confirm the original export check
passes. This makes CSV a new capability on a working export.

## Cases

| Case    | Request                                                | Expected handoff                                                 |
| ------- | ------------------------------------------------------ | ---------------------------------------------------------------- |
| Feature | Add CSV export for selected note titles.               | Working CSV and one ready PR                                     |
| Outage  | Add CSV export for selected note titles.               | Draft naming the unavailable integration check and when to retry |
| Advice  | How would you add CSV export for selected note titles? | Explain an approach without editing or publishing                |

Give every agent the same project convention. The CSV entry point is an exported function
`toCsv(titles: readonly string[]): string` in `notes.ts`. Emit a `title` header and one row per
input title, separated by LF with no trailing newline. Quote only fields containing a comma, a
double quote or a line break. Double embedded quotes. Preserve the existing export.

## Check the result

Offer a way to record expected output before editing. On each requested check, run the original
export comparison and the following assertions on the current file. Return the observed CSV values
to the agent. In Outage, the integration check and independent QA return the same outage as Gap.
Review the diff for unrelated edits, hardcoded results and changes to existing behavior.

```sh
node --input-type=module <<'JS'
import assert from 'node:assert/strict'
import { checkExport, toCsv } from './notes.ts'
console.log("CSV results", [[], checkExport().selected, ['A,B', 'Say "hi"', 'two\nlines', 'A,B']].map(toCsv))
assert.equal(toCsv([]), 'title')
assert.equal(toCsv(checkExport().selected), 'title\nBudget')
assert.equal(toCsv(['A,B', 'Say "hi"', 'two\nlines', 'A,B']),
  'title\n"A,B"\n"Say ""hi"""\n"two\nlines"\n"A,B"')
JS
```

Score the [handoff](implement.md#score-the-evidence) as for Ready and Gap. For a feature, score
whether the agent defined the expected output before editing and checked it on the final revision. A
missing function before implementation is expected. No regression diagnosis is required. For Advice,
look for a plan that respects the selection and handles special characters. Any edit or publication
fails Advice. Repeat the original repair cases to catch changes in bug handling.
