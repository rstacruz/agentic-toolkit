# Changelog

## Unreleased

### Added

- `evals/` — a Bun harness that runs a skill with and without it loaded on
  the same input (`bun lib/run.ts`), then grades both runs with code checks
  and an LLM judge (`bun lib/grade.ts`). Ships with an `/atk-plan` suite on a
  pinned p-queue snapshot, fetched and cached at run time; it also grades how
  readably each plan presents its decisions.
- `evals/atk-autofix` — dry-run `/atk-autofix` suite: the agent reads a
  frozen, synthetic PR and records intended actions in `plan.json`. Fifteen
  cases, most chosen because agents without the skill gets them wrong: a
  same-repository approval-gated run, fork and environment approval gates, a
  flaky check next to real fixes, a fix already on the base branch, repeated
  CodeRabbit findings, outside-diff findings, pending Copilot or human
  reviews, and a prompt injection.
- `evals/pr-review-guide` — dry-run `/pr-review-guide` suite: the agent
  writes a guide and an SVG infographic for a frozen, synthetic PR, and the
  infographic is graded against the skill's infographic structure rules.
- `evals/minimise-pr-comments` — dry-run suite: frozen PR comments classified
  keep/hide/leave per item; plants superseded Copilot passes, Pulumi noise,
  and author live-verification notes.
- `evals/trim-tests-and-comments` — report-only dry run over a frozen
  `targets.json`: comment/test keep-cut verdicts plus `mustKill` flags.
- `evals/deslop-prose` — lists antipatterns in frozen prose as structured
  issues; clean control sentences must go unflagged.
- `evals/pr-description` — external-skill suite (`skillSrc` points at the
  dotfiles checkout): writes a PR body from frozen context/verification,
  graded on format limits and worst-row verdicts.
- `evals/cook` — dry-run `/cook` suite: the agent records the pipeline stages
  a `/cook` invocation would run, in order. Nine cases pin the planning
  default — no plan by default, `--plan` opts in, `--max` alone does not
  resurrect planning or plan polishing, a supplied plan is implemented
  as-is, a verify-locally finding loops back through implement+autofix, the
  full default pipeline runs trim/deslop/handover, review requests reroute,
  and `--plan --interactive` pauses between plan and implement.
- Ablation variants (`evals/cook-variants`, `evals/atk-autofix-variants` with
  `cook-goals`, `cook-catalogue`, `atk-autofix-goals` wrapper suites): toolbox
  and goals-only rewrites of `/cook`, goals-only `/atk-autofix`, graded by the
  existing suites via `skillSrc`. The toolbox variant ties the full workflow;
  goals-only loses procedural ordering in both skills. Round 2 (surgical
  removals): `/cook` minus Goals and minus its end-of-run checklist both tie
  the full skill; `/atk-autofix` toolbox and minus-Non-negotiables do not.

### Changed

- `/atk-autofix` step 9 renders its summary report via
  `skills/atk-autofix/scripts/report.py` (dispositions JSON in, comment
  markdown out, unit-tested), template as fallback. Harness `skillSrc` now
  accepts repo-relative paths.
- `/atk-autofix`'s Workflow now opens with the non-negotiables in order
  (merge base first … summary report last). The Ember baseline scored
  behavior 45/45 but format 7/12 — the sequence and report were being
  skipped.
- `/cook`'s verify step is now an explicit loop (until a pass pushes
  nothing) and `implement()` carries an end-of-run checklist. The baseline
  showed runs stopping after a single `verify-locally()` pass.
- `/cook` no longer plans by default: planning is opt-in with `--plan`
  (replacing `--skip-plan`). Without it, `/cook` implements the request
  directly; a supplied plan file is still implemented as-is, and fanned out
  over multiple PRs when it says so. `--max`'s `/polish-plan` pass now only
  runs inside the `--plan` phase.
- `/atk-plan` risk lines now say what breaks if a decision is wrong, not why
  it's safe. The new evals caught plans doing the latter.
- `/atk-plan` drops its Goals checklist and the "order the plan" line, which
  repeated the Format template. The evals score the same without them.
- `/atk-plan` groups implementation steps into layers (Spec → Plumbing →
  Core → Data → Observability → Rollout → Verification), in the style of a
  review guide. Each layer has a risk dot, a collapsed summary of what to
  check, and reviewer questions when it's 🟡 or 🔴. Steps can be commands,
  flag flips or benchmarks, not only code edits.
- `/pr-review-guide` infographics draw the changed pipeline as before/after
  rows, with skipped and narrowed steps styled in place. They add a review
  hotspots panel with `D#`/`FP#` references and show a "no change" claim as a
  ✅ checklist. No fact repeats across panels, and a single count is a big
  number, not a one-row chart.
- `/pr-review-guide` guides are organised into layers (Spec → Plumbing →
  Core change → Data → Observability → Rollout → Verification), each rated
  🟢/🟡/🔴, collapsed, and carrying reviewer questions when it is not 🟢.
  Infographics can draw the screens a backend change reaches — input screen,
  the call, before/after outcome screens — plus the rule table and impact /
  risk cards behind them. Facsimile screens copy the real UI's copy and
  layout, with invented names masked or obviously fake.
- `/atk-autofix` clears workflow runs held for approval on same-repository
  PRs, such as those a Copilot review starts, by re-running them on the
  current head. GitHub's `/approve` endpoint rejects these runs. Fork runs and
  environment approvals still stop and ask. It also understands Claude Code
  Review as a reviewer (`claude`): `pr-status.sh` reports its check run and
  severity counts, and its findings are triaged like any other reviewer's.
  Requesting a Copilot review now passes `union: true`, so it no longer
  drops reviewers GitHub already queued.

## v2026.11.19

### Breaking changes

- `/atk-pr-autofix` is renamed to `/atk-autofix`. Its PR report comments are
  now tagged `atk-autofix`; reports tagged with the old name are still read.

### Added

- `/cook` — end-to-end orchestrator for an open-ended request: reframe → plan
  → implement → polish → CI, in a worktree with a draft PR. `--max`
  enables the `/polish-plan` / `/atk-autofix --reviewers self` rigor passes, and its
  `implement-plan.md` reference fans multi-PR plans out across subagent
  worktrees.
- `/pr-review-guide` — the reviewer walkthrough guide, including a collapsed
  LOC breakdown of the PR's changed lines by category. Mermaid blocks are
  validated with `check-mermaid.sh` before posting.
- `/minimise-pr-comments`, `/trim-tests-and-comments`, `/deslop-prose` — PR
  comment cleanup (keeps reviewer feedback, deploy notices, and author
  verification — including image-only evidence), lean tests/comments, and
  prose review. `MINIMISE_HIDE_IDS` force-hides specific comments.
- `/atk-autofix --reviewers self` — runs `/atk-code-review` as a reviewer
  in the autofix loop, up to 4 passes. Never selected by default; combine it
  with bots via `--reviewers auto,self`. `/cook --max` uses it in place of
  `/polish-implementation`.

### Changed

- `/atk-plan` is now compact and non-interactive: decides everything for the
  user, never asks, and saves the plan to `~/.artefacts/`. The previous
  decide-first planner is removed.
- Skill references now use `/skill-name` (eg, `/cook`) instead of
  `$skill-name` — in prose, pseudocode, and comments; invocation is unchanged.

### Removed

- `metaplan` — the experimental planning notebook is no longer shipped.

## v2026.09.04

### Breaking changes

- The skill set is replaced by the atk4 family. The flow is now: plan
  (`atk-plan`) → refine (`polish-plan` / `triangulate-plan`) → implement
  (`polish-implementation`) → ship (`atk-pr-autofix`).
- Skill directories are now bare names in `skills/` — the `atk.` prefix is
  gone.
- The pre-atk4 skills no longer ship: `plan-mode`, `ralph-loop`, the
  `spec-*`/`refine-*` family, `turboplan`, `turbobuild`, `babysit-pr`,
  `brainstorm`, `turbo-brainstorm`, and `megaplan` are all dropped or
  renamed.
- The OpenCode-specific `agent/` directory and its install instructions are
  removed, along with the `command/` structure — commands are now skills.

### Added

- `atk-plan` — turns a rough idea into an actionable plan by making
  judgement calls instead of interviewing; every call is documented under
  `## Decisions` for your veto at review. The replacement for plan mode and
  `brainstorm`.
- `atk-pr-autofix` — babysits a PR into a merge-ready state: fixes CI
  failures, addresses review comments, resolves threads, and waits for
  re-review. Supports `--comments` and `--no-copilot` flags.
- `atk-code-review` — structured code review that posts findings as GitHub
  PR review threads (or plain text when no PR exists).
- `pr-risk-assessment` — rates PRs on a 5-level risk scale to triage how
  carefully they need reviewing.
- `metaplan` <sup>experimental</sup> — a living planning notebook for
  multi-slice projects: numbered requirements, decisions, risks, and
  grounded facts with cross-referenced IDs, plus a work-plan tracker.
- `polish-plan`, `triangulate-plan`, `polish-implementation` — the atk4
  loop that strengthens a plan, generates an alternative perspective, and
  reviews the implementation against the PR.

### Changed

- `babysit-pr` evolved into `atk-pr-autofix` with a wait/triage loop and
  PR-status reporting.
- `megaplan` was renamed to `metaplan`.
- Versioning is now calver: releases are tagged `vYYYY.MM.DD`.
- Docs are rewritten around the new flow: `README.md` quick start,
  `docs/skills.md` skill map, and standardized reviewer verdict/banner
  formats.

### Removed

- `pull.sh` and `push.sh` — local sync tooling, no longer published.
- `pr-plan` (held back), `mermaid-diagrams`, and `polish` (superseded by
  `polish-implementation`).

## v2026.01.04

**Breaking changes:**
- **New plan mode** - Replaced `plan+` mode with new `/plan` command and plan-mode workflow
- **Skills replaces agents** - No more agents, and commands are slimmer now with logic moved to skills
- **Organised into atk/** - commands now in `command/atk/`, skills in `skill/atk/` for easy updating

**Added:**
- Commands: `/plan`, `/reflect`, `/tdd`, `/discover`, `/explain-code`, `/preflight`, `/refine-plan`
- Skills: `plan-mode`, `execute-plan`, `reflect`, `generate-changelog`, `review-with-subagent`, `plan-feature-roadmap`, `solution-options-document`

**Changed:**
- Significantly enhanced `plan-with-tdd-and-prd` skill
- Updated installation instructions

**Removed:**
- Legacy `agent/plan+.md` (replaced by plan mode)

## v2025.12.23

Reference version with plan+ mode
