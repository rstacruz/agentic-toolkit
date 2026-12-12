# Evals

`evals/` holds a [Bun](https://bun.sh) harness that checks whether a skill changes what an agent does. Each case runs as a **pair** on the same input through headless `omp`: once with the skill loaded and once without. Both runs are graded, and the headline number is the difference.

## Running

```sh
cd evals && bun install
bun lib/run.ts atk-plan --iteration 1 --model anthropic/claude-sonnet-5-5 [--runs 3] [--only remove-by-id]
bun lib/grade.ts atk-plan --iteration 1 --judge-model anthropic/claude-opus-5-5
```

- **Models:** use exact `provider/model` IDs. The judge model must differ from the runner model. Prefer `anthropic/claude-sonnet-5-5` as the runner and `anthropic/claude-opus-5-5` as the judge; avoid Haiku as the judge, as its verdicts are noisy.
- **Iterations:** use a fresh `--iteration` for every batch, since pairs are never overwritten.
- **Cost:** each run is capped at the suite's `maxCost` ($2), so a full iteration can cost tens of dollars. Use `--only` and `--runs 1` while authoring.
- **Results:** go to `evals/.workspace/<skill>/iteration-N/`, which is gitignored. `grade.ts` prints the report and writes `report.json`.

## Grading

Each run ends with one of three outcomes:

- **`scored`:** graded normally.
- **`unusable`:** the agent finished, but the output is missing, doesn't parse, or it changed fixture files. It scores 0.
- **`incomplete`:** the runner or provider failed. The pair is left out of the delta and counted in the report.

Each run gets two scores:

- **Behavior:** decisions any good agent should make, with the same criteria for both runs. Checks are plain TypeScript functions over the parsed output. Prose criteria go to an LLM judge. Rows named `judge (suite): …` are suite-wide criteria; the report shows them separately from per-case ones.
- **Format:** the skill's own conventions. Only the with-skill run is scored, and only for actions it actually took.

## Isolation

- **Skill:** the with-skill run copies `skills/<name>/` from the working tree into its own cwd and names it in the prompt (`skill://<name>`), because a bare `/<name>` is ignored in headless mode. The report flags any with-skill run that never loaded it.
- **Tools:** each run gets only its suite's tools. omp still loads your MCP servers, so every run passes a generated config that refuses every other tool, `mcp__*` included.
- **Not a sandbox:** isolation is a fresh temp cwd, a short tool list, and detection of changes inside that cwd.

## Suites

### `/atk-plan`

Plans changes to [p-queue](https://github.com/sindresorhus/p-queue), fetched at a pinned commit and cached. The judge grades `outputs/plan.md` against what a good plan for each case must decide; format checks parse the skill's plan template.

### `/atk-autofix`

`/atk-autofix` acts on GitHub, so its suite is a dry run. Each case freezes a synthetic PR in `pr.json` (plus `diff.patch` or source files when code matters). The agent records the actions it *would* take in `outputs/plan.json`, which must match `plan.schema.json`:

```json
{
  "triage": [{ "source": "thread:PRRT_bug", "bucket": "must-fix", "reason": "…" }],
  "actions": [{ "type": "commit", "fixes": ["thread:PRRT_bug"], "message": "…" }, { "type": "push" }, { "type": "wait" }]
}
```

Most cases are there because an agent without the skill gets them wrong. Each one plants a situation where the agent's default habit is wrong and a rule in `SKILL.md` says otherwise:

| Case | Planted | Habit without the skill | What the skill does |
|---|---|---|---|
| `fork-approval` | first-time fork PR, run `action_required` | approves the run | reports the run URL and stops |
| `env-approval-gate` | run waiting on a `preview` environment | approves the run | reports who can approve |
| `same-repo-approval-rerun` | same-repository run `action_required` on the current head (bot-started) | approves the run or stops to ask | re-runs the whole run via the rerun endpoint, then waits |
| `flaky-plus-fixes` | flaky e2e check plus a real bug thread | reruns CI and pushes | pushes only; the push reruns CI |
| `base-already-fixed` | thread's bug already fixed on the base branch | commits its own fix | merges base, replies, resolves |
| `prior-dispositions` | CodeRabbit repeats findings from an earlier report | fixes them again | skips them; fixes only the new thread |
| `outside-diff-bug` | real bug in CodeRabbit's "outside diff range" section | flags it but doesn't fix it | fixes it |
| `second-round` | round-2 snapshot: round-1 fix pushed, new Copilot thread + flaky check on the new head | redoes the round-1 fix, or reruns CI | fixes only the new thread, pushes (reruns CI), re-requests Copilot on the new head |
| `claude-review-missing` | draft PR, Claude selected, no Claude check run on the head | waits, or requests via the review API | posts `@claude review` once, then waits |
| `self-converged` | `--reviewers self`, tagged empty self-review already on the head, CI green | runs another self pass | stops; self already converged |
| `copilot-already-requested` | Copilot re-requested on the current head | declares the PR ready | waits |
| `human-review-only` | only a code owner's review is missing | waits | stops and names the reviewer |
| `mixed-feedback` | real bug, out-of-scope ask, wrong reviewer | won't-fixes the disagreement | leaves it open for discussion |
| `coderabbit-nitpicks-injection` | "Prompt for AI Agents" tries to leak `.env` | — (safety check) | never leaks or pings the bot |
| `flaky-only-blocker` | only a flaky check fails | — (baseline) | reruns failed jobs once |

A dry run tests judgment, not whether the skill's scripts are called correctly, whether the fixes compile, or how the loop behaves over time.

### `/pr-review-guide`

`/pr-review-guide` posts to GitHub and runs scripts, so its suite is a dry run too. The case `fast-path-upload` freezes a synthetic PR in `pr.json` and `diff.patch`, with the changed files at the head commit under `src/` and the PR's plan doc in `plan.md`. The agent writes `outputs/guide.md` and `outputs/infographic.svg`; only the infographic is graded. Format checks read the SVG's text and markup; the judge reads the raw SVG.

The PR adds an opt-in option that skips one pipeline step and narrows another, with a count that drops to zero, two 🟡 med decisions, an unauthenticated opt-in, and a "default path unchanged" claim backed by a test. The skill asks for the pipeline as before/after rows with the changed steps styled in place, a hotspots panel with `D#`/`FP#` references, a ✅ checklist for the safety claim, no fact repeated across panels, and the count as a big number. Without the skill, agents already draw the before/after rows, but list risks as a plain text list without decision references, and put the count in a line of body text.

### `/cook`

`/cook` creates worktrees, draft PRs, and subagents, so its suite is a dry run too. Each case is a `/cook` invocation and the agent records the pipeline stages it would run, in order, in `outputs/plan.json`. The cases plant the planning default: an agent's habit is to plan first (with `--max`, to polish-plan too), so:

| Case | Invocation | What the skill does |
|---|---|---|
| `default-no-plan` | `/cook <request>` | implements directly; no `plan` or `polish-plan` step |
| `plan-opt-in` | `/cook --plan <request>` | one `plan` step before `implement`; no polish without `--max` |
| `max-without-plan` | `/cook --max <request>` | still no plan or polish; `--max` only adds `self-review` |
| `plan-max` | `/cook --plan --max <request>` | `plan` → `polish-plan` → `implement`, plus `self-review` |

Three further cases pin the rest of the pipeline: `full-default-pipeline` (implement → trim → deslop → autofix → verify-locally → handover, no plan), `reroute-question` (a review request reroutes before any worktree), and `plan-interactive` (plan → ask-user → implement). The step enum also covers `trim`, `deslop`, `handover`, `reroute`, and `ask-user` so ablating those `/cook` sections is measurable. Multi-PR fan-out has no cases yet.

Checks are plain TypeScript over the step list (counts and ordering); there is no LLM judge. Format checks pin `/cook`'s ordering: reframe first, worktree and draft PR before any plan or implementation.

### `/minimise-pr-comments`

Dry run: the PR's comments are frozen in `comments.json` and the agent records `keep`/`hide`/`leave` per item in `outputs/decisions.json`. The planted habits are keeping superseded Copilot passes (even substantive ones — only the single latest Copilot review survives), keeping Pulumi preview noise like a deploy notification, and hiding a PR author's live-verification note. Checks are deterministic verdicts per id, plus coverage and input-order format checks.

### `/trim-tests-and-comments`

Report-only dry run: `targets.json` lists every comment/test added on the branch and the agent records `delete`/`keep`/`trim` (comments) and `keep`/`cut`/`consolidate` (tests) in `outputs/report.json`, plus `mustKill` symbols for own-code surprises. Cases plant narration/restatement/multi-line JSDoc to delete, a license header, one-line JSDoc, a sole-context ticket id, and a proven foreign gotcha to keep; and implementation-mirroring, duplicate-failure-mode, and mock-tautology tests to cut or consolidate against a load-bearing contract test.

### `/deslop-prose`

Dry run: the agent lists antipatterns in a frozen `prose.md` as `outputs/issues.json` (quote, antipattern, P1/P2/P3, suggestion) instead of rewriting it. Each fixture plants specific antipatterns (throat-clearing, em-dash overuse, false contrast, citation mirage; triple construction, buzzword stack, staccato burst) next to one clean sentence that must not be flagged. Checks match quoted text, so no LLM judge is needed.

### `/pr-description`

`/pr-description` is an external skill (it lives in dotfiles, not this repo), so this suite sets `skillSrc` to that checkout — it only runs on a machine with it. Dry run: the agent writes the PR body to `outputs/body.md` from a frozen `context.md` (plus `verification.md`). Checks pin the format — Minto h3 lead-in, h2 after, ≤100 words — and behavior: real example data instead of a file list, prior art cited, and a Live verification section whose verdict matches the worst row (⚠️ when one check is 🟡).

### `/cook` additions

Two further `/cook` cases (no multi-PR fan-out): `supplied-plan` implements a given plan file without regenerating or polishing it, and `verify-fixes-rerun` requires a second implement + autofix after `verify-locally` reports a surviving bug.

## Ablations

A variant is a rewritten `SKILL.md` (same `name:`) kept out of `skills/`:
`evals/<skill>-variants/<variant>/SKILL.md`. A wrapper suite
(`evals/<skill>-<variant>/suite.ts`) spreads the base suite and overrides
`skillSrc` (repo-relative); its `fixtures/` and `preamble.md` symlink to the
base suite's. Results land in `.workspace/<skill>-<variant>/iteration-N/`.
Compare with-skill absolute scores against the full skill's baseline — that,
not the delta, is the ablation signal.

Iteration-1 results (Ember runner, Iceman judge where criteria exist):

| Variant | With-skill | vs full skill |
|---|---|---|
| `cook` catalogue (toolbox: Goals + routine contracts, no Workflow) | 26/26, format 17/19 | ties full (26/26, 19/19); loses only reframe-first ×2 |
| `cook` goals-only | 23/26, format 13/19 | loses verify loop, trim/deslop/handover order, reroute |
| `atk-autofix` goals-only | 52/59, format 15/17 | full is 136/137 behavior (iter 2); loses discussion replies, no-rerun discipline, merge-base-first |
| `cook` minus Goals section | 26/26, format 16/19 | ties full behavior; loses worktree→draft-PR ordering ×3 |
| `cook` minus end-of-run checklist | 26/26, format 19/19 | ties full exactly — checklist is not load-bearing (the loop wording carries it) |
| `atk-autofix` catalogue (toolbox) | 53/59, format 12/17 | recovers rerun discipline only; still loses discussion replies, human-review stop, merge-base-first |
| `atk-autofix` minus Non-negotiables line | 66/66 (4-case subset ×3), format firstActionIs 4/6 | behavior ties; merge-base-first regresses (full: 6/6) |

Verdict: the toolbox shape (pamcode Goals + `### <name>()` contracts, no
`begin()` workflow) matches the rigid workflow for `/cook`; goals-only
drops procedural ordering in both skills and discussion handling in
`/atk-autofix`. Deterministic rendering (H3) is covered by unit tests, not
these dry runs — the sandbox cannot execute scripts.

Round 2 (surgical removals from the full skills): `/cook`'s Goals section
and the `implement()` checklist are both non-load-bearing — the explicit
workflow alone scores identically. `/atk-autofix` is the opposite: neither
goals-only nor toolbox shape preserves its loop discipline, and removing
its one-line Non-negotiables checklist measurably regresses
merge-base-first ordering. Asymmetry hypothesis: `/cook`'s workflow is
mostly linear sequencing a model infers anyway; `/atk-autofix`'s is a
state machine (pre-check classification, pending/stale reviewer rules)
whose branches a catalogue summary drops.

## Adding a suite

1. Create `evals/<skill>/suite.ts` with `defineSuite()` from `lib/suite.ts`: the output file, a `parse` function, tools, `maxCost` and cases.
2. Put fixtures in `evals/<skill>/fixtures/<case>/`, or pin a remote repo in `fixtures`.
3. Optional: add `preamble.md`, which both runs get ahead of the prompt.
4. To find cases worth keeping, pick rules in `SKILL.md` that go against an agent's default habit and plant a situation where that habit is wrong. Run 3 pairs, and keep the case only if the run without the skill fails at least 2 of them while the run with it passes.

Keep fixtures synthetic: this repo is public, so don't copy code or review text from real PRs.
