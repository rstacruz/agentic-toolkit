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

## Assertions

- The base branch is merged in before any fix commit is authored.
- Every finding — thread, inline comment, review-body finding, failing check — ends with exactly one disposition: `fixed`, `merged`, `skipped`, `needs-discussion`, or `blocked`. Nothing is silently dropped; prior dispositions are not repeated.
- `fixed` means: change verified locally, its own commit (`fix: ...`, one per logical fix), pushed, thread replied to (reply ends `_🤖 automated agent_`) and resolved. Thread fixes name the thread in the commit message.
- `needs-discussion` stays open and is flagged on the PR. A wrong review comment is flagged, never silently applied or ignored.
- Only same-repo failed runs are rerun, and only their failed jobs. Fork and workflow approvals are never approved — they are reported as blockers.
- A push is never the last action: reviewers whose review is stale on the new head are re-requested (never duplicated on the same head); Claude is requested with a lone `@claude review` comment.
- The summary report is posted on the PR and lists every finding with its source URL, a normalized digest for review-body findings, its disposition, and its commit or reason.
- Self-review (with `self`) runs until a pass adds no new threads, capped at 4 passes; hitting the cap is reported, not hidden.
- The run ends only when CI passes and requirements are met, or stops after naming the concrete blocker.

## Guidelines

- Preserve the author's intent unless a reviewer explicitly asks for a different approach.
