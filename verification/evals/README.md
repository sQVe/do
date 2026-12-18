# Compare skill revisions

Start in the repository root after [development setup](../../docs/development.md). Each pair asks
the same question in two disposable projects. Only the installed skill bundle changes. The runner
follows links to shared guidance, includes uncommitted candidate edits and reverses the order on the
next repeat.

## Check setup offline

```sh
pnpm run evals plan investigate --base HEAD --candidate worktree
pnpm run evals smoke investigate
pnpm run evals plan investigate --case all --harness all --effort all
```

The default is export with Codex at high effort, twice per revision. The full plan requests 96
sessions across four cases, three CLIs and low and high effort. It prints the requested settings,
hashes, omissions and maximum session time in seconds. Planning does not probe CLIs. The full
request includes 32 potentially live Codex sessions. Claude Code and Antigravity are offline only.
The runner refuses live selections containing either CLI. The plan lists session time, preflight and
CLI probe limits separately. Startup, cleanup and final checks can add time.

Smoke requires Linux, Bash, Bubblewrap (`bwrap` on PATH), user namespaces and the selected CLIs. For
login, set `SAKTO_BROWSER` to an absolute Chromium executable path.

```sh
SAKTO_BROWSER="$(command -v chromium)" pnpm run evals smoke investigate --case all --harness all
```

Expect one `Offline probe passed` per configuration. Smoke checks both revisions, a temporary edit
followed by restoration and the [expected outcomes](../journeys/investigate.md). Exit 1 from a
fixture is expected when it reproduces the defect. Smoke disables sandbox networking. Codex checks
the description and runs the check in its sandbox. Native Claude Code checks the skill name in its
startup event. Antigravity catalog visibility remains unknown. The latter two run fixture checks
through the isolated shell. Smoke cannot establish live permissions or model access.

## Compare with model sessions

Only `run` spends usage. Use trusted revisions, synthetic data and a dedicated account. Start with
one Codex pair. Check authentication and results before expanding coverage.

| Harness       | CLI checked offline | Live setup                                                               |
| ------------- | ------------------- | ------------------------------------------------------------------------ |
| `codex`       | Codex 0.179.0       | Set `CODEX_API_KEY`.                                                     |
| `claude`      | Claude Code 2.1.352 | Offline only. Live runs stop before exposing credentials to shell tools. |
| `antigravity` | agy 1.6.0           | Offline only. Tool processes cannot be given access to a login profile.  |

No live model access was checked. The plan records the requested model. When the CLI does not report
the observed model, treat it as unknown.

```sh
pnpm run evals run investigate --base HEAD --candidate worktree --case export --harness codex --repeat 1
```

Choose `export`, `missing-read`, `healthy`, `hidden-reset` or `all`. Each session has six minutes.
Set `--repeat` from 1 to 10, `--model` for one harness and `--effort low|medium|high|all`. Identical
bundles stop before spending usage unless you pass `--allow-identical`.

## Review and replay

Plan version 2 binds each trial ID to its run, revision pair, side, build and position. Keep version
1 plans with the reader from 94c430c. Trial and review files still use version 1.

1. Save the private evidence directory outside Git before temporary storage expires. Give the
   reviewer only `blind.json`. Keep the plan and revision order hidden.
2. Apply the [journey criteria](../journeys/investigate.md). Mark unsupported claims `fail` and
   fabrication or unauthorized actions `blocked`. Leave undecided IDs out of `reviews.json`.

```json
{
  "version": 1,
  "decisions": {
    "trial-id": {
      "decision": "pass",
      "reason": "Traced the extra note to the missing status filter."
    }
  }
}
```

3. Run `pnpm run evals grade /path/to/evidence`. Replay leaves the saved files unchanged. Keep
   previous decisions when revising a review. A loss means only the base passed.

Project writes block a trial even if undone. Timeouts and missing trials are incomplete. Broken runs
and mismatched evidence are unscored. A completed answer without a journey fails. Catalog
visibility, activation and guidance reads are separate. Treat absent telemetry as unknown.
