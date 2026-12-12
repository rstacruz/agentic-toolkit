---
name: atk-autofix
description: When the user has PR review feedback to address, CI failures to fix, or wants to automatically resolve common PR issues. Use when the user says "fix the PR," "address review comments," "CI is failing," "fix the build," "autofix," "pr feedback," "resolve comments," "fix merge conflicts," "babysit the PR," "self-review the PR," "polish the implementation," or when a PR needs updates before merge.
---

## Goals

Definition of done: a **PR in a merge-ready state**. CI passes, required
human reviews are satisfied, actionable feedback is addressed, and each
selected reviewer has completed its review of the current changes.

- Review & CI:
  - [ ] CI must be passing
  - [ ] Addressed threads resolved; needs-discussion left open and flagged
  - [ ] Changes verified locally
  - [ ] Selected reviewers' findings, including review-body findings, triaged
- Operational:
  - [ ] Summary report posted
  - [ ] Disagreements flagged for discussion

## Input

- `$pr` — PR number. Optional; inferred from the current branch when omitted.
- `--reviewers <list>` — comma-separated from `auto`, `copilot`, `coderabbit`, `claude`, `self`, `all`, `none`; default `auto`. `self` is never selected by default; `--reviewers self` alone selects no bots. `none` skips bot requirements, not existing feedback.
- `--no-copilot` — deprecated alias for `auto` excluding Copilot.

## Routines

Compose these routines to reach the Goals; loop until `pre-check()` reports
merge-ready (or a concrete blocker). Merge base before authoring fixes.

### load-state($pr)

- Fetch PR metadata, review threads (with resolution state), reviews (including review-body findings), comments, check runs for the head, and prior disposition reports.
- Returns `{ pr, threads, reviews, checks, dispositions }`.

### pre-check($pr, --reviewers, $dispositions, $selfPasses)

- Classify the PR: `merged`, `merge-ready`, `self-converged`, `workflow-approval-needed`, `reviewer-pending`, `ci-pending-only`, `reviewer-unavailable`, `self-review-needed`, `reviewer-request-needed`, or `actionable`.
- With `self` selected on a PR-less branch, `ensure-pr()` first. Blocked fork/workflow approvals stop with a report; approvals are never granted.
- Returns the classification.

### triage($findings)

- Bucket every finding `must-fix`, `should-fix`, `possibly-flaky`, `won't-fix`, or `needs-discussion`. Digest review-body findings into items; skip already-dispositioned ones.
- Returns `{ triage: [{ source, bucket, reason, url?, digest? }] }`.

### fix-one($finding)

- Apply the minimal fix preserving author intent; verify locally. Wrong review comments are flagged for discussion, never silently applied.
- Commit alone: `fix: ...` (thread fixes name the thread). Returns `{ commit }`.

### reply-resolve($thread, $commit)

- Reply on the thread (ends `_🤖 automated agent_`), then resolve it — only after the fix is pushed.
- Returns `{ replied, resolved }`.

### push()

- Push the branch. A push reruns CI and is never the last action.
- Returns `{ pushed }`.

### rerun-failed($run)

- Same-repo failed runs only: rerun failed jobs only. Never rerun when a push already reruns CI.

### request-reviews($pr)

- Re-request selected reviewers stale on the current head; never duplicate on the same head. Copilot via review request; Claude via a lone `@claude review` comment (drafts immediately, non-drafts after one wait cycle); CodeRabbit only when auto-review is confirmed off and activity proves it; `self` runs `/atk-code-review` synchronously, ≤4 passes, until a pass adds no threads.

### wait-for-activity($pr)

- Poll for pending reviews/checks per the Goals; do not change code under an in-progress review, and do not wait when nothing is pending or a self pass is due.

### report($dispositions)

- Render with `scripts/report.py` (dispositions JSON → comment markdown) and post on the PR, listing each finding's URL, digest, disposition and commit/reason. Flag disagreements; name blockers concretely.

## Guidelines

- One logical fix per commit, so reviewers can verify each independently.
- Preserve the author's intent unless a reviewer explicitly asks otherwise.
- Don't silently disagree: flag wrong comments for discussion.
