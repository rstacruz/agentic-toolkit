---
name: cook-one
description: Attend to an open-ended request as a single PR (worktree, implementation, local verification, evidence and handover). Usually spawned by /cook; use directly only when the user explicitly asks for /cook-one.
---

## Goals

Definition of done: an open-ended request delivered as a verified result.

- Code changes:
  - [ ] Worked on in a worktree (not the main working copy)
  - [ ] Worked on in a branch
  - [ ] Verified through `/atk-autofix`; plus a `/atk-autofix --reviewers self` pass when `--max`
  - [ ] Verified locally by exercising the change; evidence posted on PR (see `verify-locally()`)
  - [ ] Impact on real production data analysed and posted (only when relevant; see `impact-analysis()`)
  - [ ] Added prose (markdown and code comments) is concise, non-repetitive, and readable
  - [ ] Readable PR description
  - [ ] Tiny review guide posted as a PR comment (when `/tiny-review-guide` is available; see `tiny-review-guide()`)
  - [ ] CI passing
- Operational:
  - [ ] Orchestrated with subagents to keep a long-running high-level context window

## Input

- `$request` - required
- Options:
  - `--max` - enable the extra rigor pass: `/atk-autofix --reviewers self`. Off by default

## Skill dependencies

Read these to understand context:

- `/atk-autofix`
- `/pr-description` - optional, external; PR title/description guidelines when available
- `/worktrunk` - optional, external; used by prepare-worktree() when available
- `/trim-tests-and-comments`
- `/deslop-prose`
- `/skimmable` - optional, external; formatting guidelines when available
- `/impact-analysis` - optional, external; guidelines for `impact-analysis()`
- `/page-screenshot` - optional, external; captures locally served pages in `verify-locally()`
- `/tiny-review-guide` - optional, external; used by `tiny-review-guide()`

## Workflow

Follow these instructions; do not assume tasks are too small.

```pseudocode
begin({ $request, … }) {
  prepare-worktree()
  create-draft-pr()

  # -- implement phase --
  subagent { implement() }
  # implement() can run long (/atk-autofix polls CI), up to 1h in some cases

  # skip silently otherwise; see the `/impact-analysis` skill when available
  if (change affects behavior that production data can measure over the last 30 days) {
    subagent { impact-analysis() }
  }

  update PR title and description via `/pr-description` (plain summary when unavailable); keep the Live verification table from `verify-locally()`

  # skip silently when the `/tiny-review-guide` skill is unavailable
  tiny-review-guide()

  sanity-check()
  write-handover()
}
```

### prepare-worktree()

Ensure that we're working in a fresh worktree.

If pwd is:

- the project we're working on, and
- is in a branch that is not `main`, and
- it has no differences from `main`,

...then use it. Otherwise, prepare a worktree:

- Use the `/worktrunk` skill's `wt switch --create $branch-name` when available; otherwise `git worktree add`.
- For branch name, use format `<handle>/<three-word-max>`, where `<handle>` is the user's GitHub login (eg, `gh api user -q .login`).

### create-draft-pr()

- Create an empty commit, push it, create draft PR

### implement()

```
def implement() {
    implement the request
    commit && push

    # ensure tests and comments are lean; use fresh subagent.
    # unattended runs skip its approval gate — the PR is the review surface
    subagent { apply /trim-tests-and-comments }

    deslop-prose()

    if (--max) { /atk-autofix --reviewers self } else { /atk-autofix }
    # /atk-autofix polls CI, which can run long. Whatever happens, end
    # with a concrete report: files changed, test/type-check results, and
    # current CI state (pass/fail/pending — name what's still pending). A
    # bare "waiting on CI" with no data is not an acceptable final report.

    # fresh subagent, so the implementer doesn't grade its own work
    subagent { verify-locally() }
    if (verify-locally() pushed fixes) { /atk-autofix }

    # mark implementation done for /cook monitoring (local commit, not pushed)
    git commit --allow-empty -m "finish implementation"
}
```

### deslop-prose()

Spawn a subagent that edits only lines added on this branch (diff against the base), fixing what `/deslop-prose` finds:

- Markdown prose: apply `/deslop-prose` and `/skimmable`.
- Inline code comments: apply `/deslop-prose`.

Commit and push the result.

### verify-locally()

- [ ] Changed behaviour exercised in the worktree, beyond tests
- [ ] Can't run locally → closest proxy (eg, script against the changed function), with the gap stated in the evidence
- [ ] Screenshots of UI or terminal output for anything visual, including dependency, tooling, or build-config changes that can affect rendered UI
- [ ] One screenshot per risky area, each captioned with what it proves (eg, "About page shows 10.6.3", "docs page renders source snippets")
- [ ] Locally served pages (eg, a static build served over HTTP) captured via `/page-screenshot` when available
- [ ] Evidence posted as one PR comment headed `### Live verification (local)`; edited on re-runs
- [ ] Same screenshots in the PR description, as a captioned table under a *Live verification* heading that links to that comment

### impact-analysis()

Estimate how many production records the change affects, positively and negatively (last 30 days), following the external `/impact-analysis` skill. Post the result on the PR and the linked ticket; skip the analysis when the skill is not available.

- If the result shows the change is riskier or less useful than assumed, say so in the PR description.
- Link the comment from `write-handover()`; don't repeat the numbers.

### tiny-review-guide()

When the external `/tiny-review-guide` skill is available, write a review guide for this PR, post it as a PR comment, and include it in your final response. Skip silently when the skill is unavailable.

### sanity-check()

- [ ] PR is open, has accurate title and description
- [ ] CI is passing

### write-handover()

Write handover doc and leave it as a PR comment.
Do not duplicate content already captured in other artifacts (specs, tickets, ADRs, issues, commits, diffs). Reference them by path or URL instead.
Include context that may not be there — eg, decisions done midway through implementation.
Do not include context not relevant for continuing work. Eg: "state: draft", "CI green", "approval needed"

General format:

~~~ markdown
### :compass: Handover

- <condensed notes; 4 bullet points max>

<details>
<summary>Full content</summary>

... {contents here}

</details>
~~~

## Guidelines

- Use subagents liberally. Act as an orchestrator.
- When invoking subagents, ask them to read this `/cook-one` skill so they understand context.
- When invoking subagents, pass `--max` through if it was given.
- Trim tests / minimise subagent:
  - If *agent="sonic"* is available, use that
