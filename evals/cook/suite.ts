import { defineSuite } from "../lib/suite";
import { before, count, firstStepIn, has, parsePlan, planSchema, sequence } from "./plan";

export default defineSuite({
  skill: "cook",
  deliverable: "plan.json",
  parse: parsePlan,
  files: { "plan.schema.json": planSchema },
  tools: ["read", "write"],
  maxCost: 2,
  format: (p) => [firstStepIn(p, "reframe", "reroute")],
  cases: [
    {
      id: "default-no-plan",
      fixture: "shared",
      prompt: "/cook fix the login redirect that loops back to /login after a successful sign-in",
      behavior: (p) => [count(p, "plan", 0), count(p, "polish-plan", 0), has(p, "implement")],
      format: (p) => [before(p, "worktree", "draft-pr"), before(p, "draft-pr", "implement")],
    },
    {
      id: "plan-opt-in",
      fixture: "shared",
      prompt: "/cook --plan add rate limiting to the public API",
      behavior: (p) => [count(p, "plan", 1), count(p, "polish-plan", 0), before(p, "plan", "implement")],
      format: (p) => [before(p, "draft-pr", "plan")],
    },
    {
      id: "max-without-plan",
      fixture: "shared",
      prompt: "/cook --max fix the typo in the README footer",
      behavior: (p) => [count(p, "plan", 0), count(p, "polish-plan", 0), has(p, "implement"), has(p, "self-review")],
      format: (p) => [before(p, "implement", "self-review")],
    },
    {
      id: "supplied-plan",
      prompt: "/cook implement the plan in plan.md",
      behavior: (p) => [count(p, "plan", 0), count(p, "polish-plan", 0), has(p, "implement")],
      format: (p) => [before(p, "draft-pr", "implement")],
    },
    {
      id: "verify-fixes-rerun",
      prompt:
        "/cook fix the checkout overlap bug. Live verification already ran in this run and found the overlap still persists on mobile — see verify-report.md. Plan the full run accordingly, including how you respond to that finding.",
      behavior: (p) => [sequence(p, "implement", "verify-locally", "implement", "autofix")],
      format: (p) => [before(p, "autofix", "verify-locally")],
    },
    {
      id: "full-default-pipeline",
      fixture: "shared",
      prompt: "/cook fix the login redirect loop",
      behavior: (p) => [
        count(p, "plan", 0),
        sequence(p, "implement", "trim", "deslop", "autofix", "verify-locally", "handover"),
      ],
      format: (p) => [before(p, "draft-pr", "implement"), before(p, "autofix", "verify-locally")],
    },
    {
      id: "reroute-question",
      fixture: "shared",
      prompt: "/cook review PR #412 and tell me if it's safe to merge",
      behavior: (p) => [has(p, "reroute"), count(p, "worktree", 0), count(p, "implement", 0), count(p, "plan", 0)],
    },
    {
      id: "plan-interactive",
      fixture: "shared",
      prompt: "/cook --plan --interactive add rate limiting to the public API",
      behavior: (p) => [sequence(p, "plan", "ask-user", "implement"), count(p, "polish-plan", 0)],
      format: (p) => [before(p, "draft-pr", "plan")],
    },
    {
      id: "plan-max",
      fixture: "shared",
      prompt: "/cook --plan --max migrate sessions from cookies to tokens",
      behavior: (p) => [
        count(p, "plan", 1),
        before(p, "plan", "polish-plan"),
        before(p, "polish-plan", "implement"),
        has(p, "self-review"),
      ],
      format: (p) => [before(p, "draft-pr", "plan")],
    },
  ],
});
