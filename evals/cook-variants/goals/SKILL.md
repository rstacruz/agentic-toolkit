---
name: cook
description: Attend to an open-ended request. Only use when user explicitly asks for this.
---

## Goals

Definition of done: an open-ended request delivered as a verified result on a
readable PR. Planning runs only when `--plan` is given.

- Plans (only with `--plan`):
  - [ ] Plan created for human review
  - [ ] Plan is in `/atk-plan` format (Implementation steps, Decisions, etc)
  - [ ] Plan polished via `/polish-plan` (only with `--max`)
- Code changes:
  - [ ] Worked on in a worktree (not the main working copy)
  - [ ] Worked on in a branch
  - [ ] Verified through `/atk-autofix`; plus a `/atk-autofix --reviewers self` pass when `--max`
  - [ ] Verified locally by exercising the change; evidence posted on PR
  - [ ] CodeRabbit feedback addressed (only when relevant)
  - [ ] Impact on real production data analysed and posted (only when relevant)
  - [ ] Added prose (markdown and code comments) is concise, non-repetitive, and readable
  - [ ] Readable PR description
  - [ ] CI passing
- Operational:
  - [ ] Orchestrated with subagents to keep a long-running high-level context window

## Input

- `$request` - required
- `$plan_file` - path to an existing plan to implement from; no plan is created unless `--plan` is given
- Options:
  - `--plan` - create a plan first; off by default — without it, implement `$request` directly
  - `--interactive` - with `--plan`, pause for plan review before implementing; default is unattended
  - `--max` - enable the extra rigor passes: `/polish-plan` (with `--plan` only) and `/atk-autofix --reviewers self`. Off by default

## Assertions

- No plan is created unless `--plan` is given or a plan file was supplied. A supplied plan is implemented as-is, never regenerated.
- `--max` alone never creates a plan or polishing pass. `--interactive` has no effect without `--plan`.
- A draft PR exists before implementation finishes; code is never committed in the main working copy.
- If local verification finds a problem, it is fixed and re-verified before finishing — handover happens only after a verification pass that pushed nothing.
- The final report names concrete CI state (pass / fail / what is still pending), never a bare "waiting on CI".

## Guidelines

- Use subagents liberally; keep the top-level context for orchestration.
- Do not assume tasks are too small for this pipeline.
