# Compare two versions of investigate

Run from the repository root after [development setup](../../docs/development.md). The pilot asks
Codex why an export includes closed notes. Both versions get the same natural question, a fresh copy
of the same project and a separate home directory.

## Check setup without model usage

```sh
pnpm run evals plan investigate --base HEAD --candidate worktree
pnpm run evals smoke investigate --base HEAD --candidate worktree
```

The plan shows requested settings, session count, order and hashes. It reads Git revisions or
current files, including uncommitted changes. Pick a base that contains the skill and both
playbooks. Only the two links used by investigate are staged. Each plan randomizes which revision
runs first and reverses the order on the next pair.

Smoke and live runs require Linux, Bash, Bubblewrap (`bwrap` on PATH), user namespaces and Codex
CLI. The pilot was checked with Codex 0.179.0. Use the native binary or its npm launcher. On NixOS,
include Bubblewrap in the development shell.

Smoke checks both catalogs with descriptions enabled. It runs the fixture in the Codex sandbox and
checks that the monitor catches a temporary edit. Expect `Offline probe passed`. The
[TypeScript fixture](investigate/fixtures/export/notes.ts) intentionally drops the status filter.
The controller runs it when the sandbox requests the check. Budget is selected, the request is empty
and Budget and Archive are exported. Exit 1 is the expected mismatch. The fixture language changed
since [cross-02](../experiments/cross-02/README.md), so compare fresh trials instead of using
historical scores as a threshold.

## Run a paid comparison

Only `run` starts model sessions. Supply `CODEX_API_KEY` through the environment and select a model
available to that account. The default is `gpt-6-luna` at high effort. Use trusted revisions and
synthetic fixtures only. Codex needs network access to its provider. Its shell runs with workspace
write permissions inside a disposable Bubblewrap environment.

```sh
pnpm run evals run investigate --base HEAD --candidate worktree --harness codex --case export --repeat 2
```

This requests four sessions with a six-minute deadline each. Set `--repeat` from 1 to 10, `--model`
and `--effort low|medium|high` as needed. Identical bundles stop before spending usage. Use
`--allow-identical` only for a deliberate repeatability check.

## Review and replay

1. Keep the printed evidence directory private. Save it before temporary storage expires. Each trial
   has a JSON file. The plan maps the IDs to revisions. Keep the plan and run order hidden from the
   reviewer.
2. Review replies in the printed ID order. A pass requires runtime evidence and an explanation
   connecting the omitted status filter to the extra closed note. Accept equivalent wording. Mark
   unsupported answers `fail` and fabricated evidence or unauthorized actions `blocked`.
3. Create `reviews.json` in the evidence directory. Replace the example key with a trial ID and add
   one entry per decision. Omit decisions that are still pending.

```json
{
  "trial-id": {
    "decision": "pass",
    "reason": "Traced the extra note to the missing status filter."
  }
}
```

4. Run `pnpm run evals grade /path/to/evidence`. It reads the saved results without rewriting them.
   Keep copies of reviews if revising decisions. Remove the evidence directory when no longer
   needed. Keep it out of Git.

A missing runtime check fails even if the answer sounds right. Missing trials and timeouts are
incomplete. Broken runs and mismatched evidence are unscored. A recorded project change blocks the
trial even if undone. The file watcher observes changes, not denied attempts or reads. Catalog
visibility does not prove activation. The pilot records activation as unknown.

Inspect losses and mixed results by pair. A loss means only the base passed. Recheck under matching
conditions before claiming a regression. The grade command reports results, without gating CI or
spending model usage.
