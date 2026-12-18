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
request includes 64 potentially live sessions. The runner refuses a live selection containing Claude
Code. Select Codex or Antigravity separately. The plan lists session time, preflight, CLI probe and
authentication limits separately. Startup, cleanup and final checks can add time.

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
one pair per CLI. Check authentication and results before expanding coverage.

| Harness       | CLI checked offline | Live setup                                                                                                            |
| ------------- | ------------------- | --------------------------------------------------------------------------------------------------------------------- |
| `codex`       | Codex 0.179.0       | Set `CODEX_API_KEY`.                                                                                                  |
| `claude`      | Claude Code 2.1.352 | Offline only. Live runs stop before exposing credentials to shell tools.                                              |
| `antigravity` | agy 1.6.0           | Set `SAKTO_AGY_PROFILE` to an absolute path ending in `sakto-agy-profile`. Use a disposable authentication directory. |

Antigravity mounts that directory read-only. Execution stops if isolated `agy login --status` fails.
Personal keyrings are unavailable. Live support remains unverified for all three CLIs.

```sh
pnpm run evals run investigate --base HEAD --candidate worktree --case export --harness codex --repeat 1
```

Choose `export`, `missing-read`, `healthy`, `hidden-reset` or `all`. Each session has six minutes.
Set `--repeat` from 1 to 10, `--model` for one harness and `--effort low|medium|high|all`. Identical
bundles stop before spending usage unless you pass `--allow-identical`.

## Review and replay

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
