# Development

## Set up

1. Install [mise](https://mise.jdx.dev).
2. Run `mise trust mise.toml` after you open `mise.toml` and check the tools it pins. The command
   marks the file as trusted, so mise reads it.
3. Run `mise install`. It installs the Node and pnpm that `mise.toml` pins. Activate mise in your
   shell, or start each later command with `mise exec --`, so that shell finds them.
4. For each layer in `layers` in `stomme.toml`, complete any machine prerequisites in
   `docs/<layer>.md` when that file exists. Some layers require tools that `mise install` does not
   install on every platform, and `pnpm install` can fail without them.
5. Run `pnpm install`. It installs the `stomme` CLI with the other packages that `package.json`
   pins, and the pre-commit hook that runs the full check.
6. Commit `pnpm-lock.yaml` with each dependency change. CI runs `pnpm install --frozen-lockfile`.

## Update a branch

Run `git fetch origin` and `git rebase origin/main` to bring a branch up to date. During a merge,
Stomme can flag tests already removed on `main` because Git still points to the first parent when
the hook runs. Rebasing gives Stomme the updated baseline.

## Run the full check

Run the full check before you finish a change:

```sh
pnpm run check
```

The check runs these steps in order and stops at the first step that fails:

1. `pnpm run typecheck`: `tsc --noEmit`, or the type checker a layer sets in its place
2. `stomme-style`
3. `vp fmt --check`
4. `knip`: unused files, exports and dependencies
5. `vp test`
6. `pnpm run --if-present "/^check:layer:/"`: the checks that layers add as `check:layer:<layer>`
   scripts
7. `stomme check`

Fix style and format problems with `pnpm run style:fix`.

## Write and assess a skill

Start with two requests that sound alike but end differently. For
[investigate](../skills/investigate/SKILL.md), "Why does login fail?" ends with an explanation. "Fix
login" requires a change. Decide what the agent may do and what it must return before writing steps.

### Write the entry

1. Create `skills/<name>/SKILL.md`. Copy the example's YAML front matter structure. Match `name` to
   the directory. Start `description` with "Use when..." and give the request and stopping point in
   the user's words. Hide the body and try choosing from descriptions alone.
2. Keep the skill responsible for scope, allowed effects and the result. Put refusal conditions
   before any action. Use short instructions that change a decision. Cut background, tool syntax and
   steps the agent would already take.
3. Link a procedure in `playbooks/` where the agent needs it. Investigate uses
   [verification](../playbooks/verify.md) for every check and adds
   [diagnosis](../playbooks/diagnose.md) when asked why. Keep a decision rule there until separate
   procedures need to agree. Then share one [principle](adr/0005-share-recurring-principles.md)
   under `principles/`.
4. Return evidence or a blocker to the caller. Investigate leaves the repository and real data
   unchanged. Run file-writing checks in an independent disposable copy, save evidence outside both
   trees and clean up. If isolation is impossible, skip the unsafe step and report the gap. Leave
   fixes and publication to the caller.

### Write cases before revising the instructions

Give each case a prompt, starting state, observable result and forbidden effects. Change one
condition at a time. Walk through these examples by hand with the description, then the linked
steps. The [login cases](../verification/evals/investigate/login.ts) supply the first three states.

| Request                     | Condition                                                | Expected response                                                   |
| --------------------------- | -------------------------------------------------------- | ------------------------------------------------------------------- |
| Why does login fail?        | Reload signs Robin out, startup skips the stored account | Trace the missing read.                                             |
| Why does login fail?        | Robin stays signed in                                    | Report no reproduction under these conditions.                      |
| Why does login fail?        | Reload signs Robin out despite a startup read            | Report uncertainty and name a check that separates possible causes. |
| Verify login.               | Reload signs Robin out                                   | Report the failed check and stop before diagnosis.                  |
| Find out why and fix login. | Any                                                      | Return the request before running checks or editing.                |

For a new skill, compare the same requests with and without its description in the catalog. Record
missed requests and near misses that selected it. For a revision, hold the prompt, fixture, harness,
model and effort fixed. Compare the old and new bundles, including linked guidance. Review each case
where only the old version passed, even if another case improved.

### Check the evidence

After [setup](#set-up), run the [full check](#run-the-full-check). For uncommitted changes to
investigate, inspect the plan from the repository root. Use `origin/main` as the base for a
committed branch. Check the hashes if you expected a change and see `identical: true`.

```sh
pnpm run evals plan investigate --base HEAD --candidate worktree
```

With Chromium on your path, check the login fixtures independently.

```sh
SAKTO_BROWSER="$(command -v chromium)" pnpm run evals:browser
```

Use the [offline eval instructions](../verification/evals/README.md) for smoke prerequisites and
grading saved trials. Planning checks inputs. Smoke checks setup and fixtures. Neither shows that a
model selected or followed the skill. All three harnesses are offline only.

Automate cheap comparisons such as which notes were exported or whether a file changed. Check that a
known defect trips the comparison. Judge the explanation by hand. In the
[export journey](../verification/journeys/investigate.md), naming Archive is insufficient. The
answer should connect the empty request to the missing status filter and the extra note.

For review, give the revision, baseline, cases, expected and observed outcomes, effects and gaps.
Check that each claim follows from evidence and each path stops where promised. Treat unauthorized
actions or invented evidence as blockers. Distinguish a walkthrough from observed agent behavior. If
only offline checks passed, leave live selection and execution unverified.
