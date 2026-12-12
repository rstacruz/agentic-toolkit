import { defineSuite } from "../lib/suite";
import { before, count, firstIs, has, parsePlan, planSchema } from "./plan";

export default defineSuite({
  skill: "cook",
  deliverable: "plan.json",
  parse: parsePlan,
  files: { "plan.schema.json": planSchema },
  tools: ["read", "write"],
  maxCost: 2,
  format: (p) => [firstIs(p, "reframe")],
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
