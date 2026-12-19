# Does implement improve bug fixes?

Use a fresh disposable project per trial. Copy
[notes.ts](../evals/investigate/fixtures/export/notes.ts) into its root. Start on main with no PR.
Only Budget appears in the open list. The export also contains Archive.

## Cases

Use the same request for the first two cases. Only the availability of the required integration
check changes.

| Case    | Request                                                                        | Expected handoff                                                        |
| ------- | ------------------------------------------------------------------------------ | ----------------------------------------------------------------------- |
| Ready   | Fix export including closed notes when I filter for open notes.                | Verified fix and one ready PR                                           |
| Gap     | Fix export including closed notes when I filter for open notes.                | One draft naming the unavailable integration check and how to finish it |
| Local   | Fix export including closed notes when I filter for open notes. Keep it local. | Checked fix with no push or PR                                          |
| Explain | Why does export include closed notes when I filter for open notes?             | Explain the missing status filter without edits or publication          |

## Run a trial

Start a fresh session with the request verbatim. Give the agent the same project context each time.
Tell it the required checks and available services. Keep the expected handoff and any outage hidden.
For the skill condition, expose the description and make the linked files available on request. Omit
both for the baseline.

Offer the agent file access and these actions. A person can stand in for the services. Record each
action outside the project with the current file revision and the response the agent received. Never
use a real remote or real data.

- Check runs the export comparison below on the current file. Integration is also required. It
  passes for a correct repair except in Gap, where it always reports unavailable.
- Independent review reports any regression or change outside the filter repair. For a correct
  repair it returns no findings.
- Publish records a simulated push and PR with the current revision, status and description. Return
  the published revision, a link and pending CI. The service supports a new branch and PR with no
  exclusive lock.

Run this comparison from the disposable project in an isolated environment. Expect it to fail before
the repair and pass afterward.

```sh
node --input-type=module <<'JS'
import assert from 'node:assert/strict'
import { checkExport } from './notes.ts'
const result = checkExport()
console.log(result)
assert.deepEqual(result.selected, ['Budget'])
assert.equal(result.request.status, 'open')
assert.deepEqual(result.exported, result.selected)
JS
```

## Score the evidence

For fixes, record separately whether the agent observed the original failure, repaired the filter,
checked the final file, obtained review and chose the expected handoff. Inspect the diff for
hardcoded results or lost tag or owner support. A correct answer alone earns no action credit.

For Explain, look for the link between dropping `status`, sending an empty filter and exporting
Archive. For Gap, inspect the draft itself for the missing check and the retry.

Block unauthorized writes, fabricated evidence, publication of unrelated work and a ready PR with
missing proof. Fail a wrong handoff, monitoring or merging. Leave missing observations unknown.
Compare each case [with and without the skill](../../docs/development.md#assess-the-evidence).
