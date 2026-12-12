---
name: cook
description: Attend to an open-ended request. Only use when user explicitly asks for this.
---

## Goals

Definition of done: an open-ended request delivered as a verified result.

- Plans (only with `--plan`):
  - [ ] Plan created for human review, in `/atk-plan` format
  - [ ] Plan polished via `/polish-plan` (only with `--max`)
- Code changes:
  - [ ] Worked on in a worktree, on a branch
  - [ ] Verified through `/atk-autofix` (plus `--reviewers self` when `--max`)
  - [ ] Verified locally; evidence posted on PR
  - [ ] Added prose is concise and readable
  - [ ] Readable PR description, CI passing
- Operational:
  - [ ] Orchestrated with subagents

## Input

- `$request` - required
- `$plan_file` - existing plan to implement from
- Options: `--plan` (plan first; off by default), `--interactive` (with `--plan`, pause for plan review), `--max` (extra rigor: plan polish with `--plan`, self-review pass)

## Skill dependencies

`/atk-plan`, `/polish-plan`, `/atk-autofix`, `/minimise-pr-comments`, `/trim-tests-and-comments`, `/deslop-prose`, `/pr-review-guide`; optional external: `/pr-description`, `/worktrunk`, `/impact-analysis`, `/autofix`, `/page-screenshot`, `/skimmable`.

## Routines

Pick and compose the routines below to reach the Goals. Order is yours to
infer; loop `verify-locally()` → `implement()` → `autofix()` until a
verification pass pushes nothing.

### reroute-if-needed()

- Short question → answer directly. PR review request → hand off to `/atk-code-review`.
- Returns `"handled"` when the request was rerouted (stop), otherwise proceed.

### prepare-worktree()

- Ensure a fresh worktree on branch `<github-handle>/<three-word-max>` (via `/worktrunk` when available, else `git worktree add`). Reuse the current checkout only if it is already on a non-`main` branch with no diff from `main`.
- Returns `{ path, branch }`.

### create-draft-pr()

- Empty commit, push, open a draft PR for the worktree branch.
- Returns `{ pr }`.

### plan($request)

- Fork a subagent to run `/atk-plan $request`; post the plan on the PR as a `### Plan (WIP)` comment in a `<details>` fold, reformatted by `/skimmable` when available.
- Returns `{ plan_file, multiPR }`.

### polish-plan($plan_file)

- Run `/polish-plan`. Only with `--plan --max`.
- Returns the polished plan file path.

### implement($request, $plan_file?)

- Fresh subagent implements the request (and `$plan_file` when given) in the worktree; commits and pushes.
- With `--max`, run `/atk-autofix --reviewers self` after the first push.
- Returns `{ pushed }`.

### trim()

- Fresh subagent applies `/trim-tests-and-comments` to lines added on this branch.
- Returns `{ pushed }`.

### deslop-prose()

- Fresh subagent applies `/deslop-prose` (and `/skimmable` when available) to prose added on this branch. Commits and pushes.
- Returns `{ pushed }`.

### autofix()

- Run `/atk-autofix` until CI is green or a concrete blocker is named. Never end with a bare "waiting on CI".
- Returns `{ green, blocker? }`.

### verify-locally()

- Fresh subagent exercises the changed behaviour beyond tests (screenshots for anything visual), and posts evidence as a `### Live verification (local)` PR comment.
- Returns `{ clean, fixesPushed }`.

### impact-analysis()

- Only when the change affects behaviour production data can measure: subagent estimates affected records (last 30 days), posts to the PR. Skip silently otherwise.

### coderabbit-autofix()

- Only when the repo has CodeRabbit config and `/autofix` exists: run it non-interactively, applying fixes judged valid. Returns `{ applied, deferred }`.

### finish($pr)

- Set title/body via `/pr-description` (keeping the Live verification table), apply `/minimise-pr-comments`, write the `/pr-review-guide` comment.
- `write-handover($pr)`: PR comment, ≤4 bullets plus a `<details>` fold, referencing other artifacts instead of duplicating them.

## Guidelines

- Use subagents liberally; planning and trimming use fresh subagents.
- Pass `--max` to implement-phase subagents; `--plan` belongs only to `plan()`.
