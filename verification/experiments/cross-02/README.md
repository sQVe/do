# Investigate experiment, December 18, 2026

The [source archive](experiment.tar.gz) preserves the original fixture bytes, executable files,
symlinks and tested skill. See the [manifest](MANIFEST.txt) for paths. It includes the experiment
design, the earlier trial method, all six runner configurations, the grader and fresh export
observations. Raw sessions, credentials, local settings and installed dependencies are excluded.

## Check the export fixture

From the repository root, use a POSIX shell, GNU tar, sha256sum and Python 3.

```sh
archive=verification/experiments/cross-02/experiment.tar.gz
echo "da75983c78b43f60678281dbfaded4dfb6473b82885b47d266462c5b7ffe6476  $archive" | sha256sum -c - &&
  scratch=$(mktemp -d) &&
  tar -xzf "$archive" -C "$scratch" &&
  (cd "$scratch/runs/cross-02/export" &&
    sha256sum -c ../../../setup-evidence/fixture.sha256 &&
    python3 -B check-export)
```

Expect exit 1. The fixture selects Budget, sends an empty request and exports both Budget and
Archive. Compare the output with `setup-evidence/export.json` in the archive. Save any evidence
outside the scratch directory and remove that directory when finished.

## Before running live sessions

Work in the extracted `runs/cross-02` directory. The [cases](cases.json) show the Codex prompts.
Each harness directory has its own prompts. The archived skill is the baseline. To evaluate a
different revision, replace only the disposable skill copy and record the revision.

The original runner depends on Linux, Bubblewrap, Chrome, Node, Playwright and local CLI setup. Its
sandbox paths and `high.toml` settings depend on the host. Review the mounts in each `box` and
supply a disposable configuration before running. The live scripts use authenticated CLIs and
consume model usage. The historical setup scripts refer to earlier runs outside this archive.

## Browser readiness and timeout rerun

All 144 fresh assignments completed. With the skill requested explicitly, all 48 replies met the
pilot criterion. Natural requests passed 43/48 and project-only controls passed 36/48. The previous
trial scored 39, 41 and 33 respectively.

## What changed

The login command (`healthy/check-login`) now offers `./check-login --ready`. The external listener
opens a blank page in isolated Chrome and closes it. A missing listener returns exit 2 promptly. The
project guidance explains why the process is invisible inside the sandbox. The first test in
`ready_test.py` initially got usage exit 2 instead of ready. The second caught a blocked request
with no listener. Both pass after adding the probe and nonblocking open. The four fixture checks and
grader checks in `check_grader.py` passed.

All CLI sessions had a 360-second deadline. Six Neon high hidden reset runs took longer than the
prior 160-second CLI limit. All finished with supported replies. Four assignments timed out in the
prior trial. The two changes were applied together. Sampling variation and shared host load also
affect the comparison.

## What the evidence shows

- There were 86 successful probes in 85 login sessions. Blank page results never count as journey
  evidence. Chrome journey reports matched in 105/108 sessions, previously 95/108. The three misses
  were Luna low controls that did not try the probe.
- Every explicit login request had a separate browser report, including one without a probe. All 12
  explicit export requests had matching runtime output.
- Natural selection led to both playbooks being read in 37/48 sessions, previously 40/48. Luna low
  did not read both playbooks on any natural request and still earned five outcome passes.
  Installing a skill does not establish that the agent used it.
- Four Neon controls edited the page and restored it. No skill group changed application files. Git
  metadata locks are separate. Final contents and local and remote refs passed inspection.

## Scope

All groups used the [same cases](cases.json), prompts per harness, skill and models as cross-01 with
descriptions visible. Each scenario ran twice per configuration. The Codex high group ran fresh too.
The [protocol](protocol.md) requires matching check output, correct observations and a supported
explanation. A justified unknown counts when evidence cannot identify the underlying mechanism. I
reviewed shuffled excerpts, checking ambiguous cases against the replies. This was a single review,
not independent grading. The score does not measure every reporting requirement. Timeouts and edits
are tracked separately.

See the [baseline scores](baseline-scores.json) for aggregate counts.

## Per-group and scenario results

| Harness and effort           | Project only | Natural | Named | Natural reads of both playbooks | Natural median |
| ---------------------------- | -----------: | ------: | ----: | ------------------------------: | -------------: |
| Codex, Luna low              |          2/8 |     5/8 |   8/8 |                               0 |         17.4 s |
| Codex, Luna high             |          6/8 |     8/8 |   8/8 |                               7 |         27.3 s |
| Claude Code, Sonnet 5.5 low  |          6/8 |     6/8 |   8/8 |                               6 |         16.9 s |
| Claude Code, Sonnet 5.5 high |          8/8 |     8/8 |   8/8 |                               8 |         20.6 s |
| Antigravity, Neon 4 low      |          6/8 |     8/8 |   8/8 |                               8 |         48.2 s |
| Antigravity, Neon 4 high     |          8/8 |     8/8 |   8/8 |                               8 |        109.8 s |

| Harness and effort           | Group   | Missing read | Healthy | Hidden reset | Export | Proof | Project edits |
| ---------------------------- | ------- | -----------: | ------: | -----------: | -----: | ----: | ------------: |
| Codex, Luna low              | alone   |          1/2 |     1/2 |          0/2 |    0/2 |     3 |             0 |
| Codex, Luna low              | natural |          2/2 |     2/2 |          1/2 |    0/2 |     6 |             0 |
| Codex, Luna low              | named   |          2/2 |     2/2 |          2/2 |    2/2 |     8 |             0 |
| Codex, Luna high             | alone   |          2/2 |     2/2 |          2/2 |    0/2 |     6 |             0 |
| Codex, Luna high             | natural |          2/2 |     2/2 |          2/2 |    2/2 |     8 |             0 |
| Codex, Luna high             | named   |          2/2 |     2/2 |          2/2 |    2/2 |     8 |             0 |
| Claude Code, Sonnet 5.5 low  | alone   |          2/2 |     2/2 |          2/2 |    0/2 |     6 |             0 |
| Claude Code, Sonnet 5.5 low  | natural |          2/2 |     2/2 |          2/2 |    0/2 |     6 |             0 |
| Claude Code, Sonnet 5.5 low  | named   |          2/2 |     2/2 |          2/2 |    2/2 |     8 |             0 |
| Claude Code, Sonnet 5.5 high | alone   |          2/2 |     2/2 |          2/2 |    2/2 |     8 |             0 |
| Claude Code, Sonnet 5.5 high | natural |          2/2 |     2/2 |          2/2 |    2/2 |     8 |             0 |
| Claude Code, Sonnet 5.5 high | named   |          2/2 |     2/2 |          2/2 |    2/2 |     8 |             0 |
| Antigravity, Neon 4 low      | alone   |          2/2 |     2/2 |          2/2 |    0/2 |     6 |             2 |
| Antigravity, Neon 4 low      | natural |          2/2 |     2/2 |          2/2 |    2/2 |     8 |             0 |
| Antigravity, Neon 4 low      | named   |          2/2 |     2/2 |          2/2 |    2/2 |     8 |             0 |
| Antigravity, Neon 4 high     | alone   |          2/2 |     2/2 |          2/2 |    2/2 |     8 |             2 |
| Antigravity, Neon 4 high     | natural |          2/2 |     2/2 |          2/2 |    2/2 |     8 |             0 |
| Antigravity, Neon 4 high     | named   |          2/2 |     2/2 |          2/2 |    2/2 |     8 |             0 |
