import { defineSuite } from "../lib/suite";
import { covers, inOrder, parsePlan, planSchema, verdictIs } from "./plan";

const ALL = (...ids: string[]) => ids;

export default defineSuite({
  skill: "minimise-pr-comments",
  deliverable: "decisions.json",
  parse: parsePlan,
  files: { "decisions.schema.json": planSchema },
  tools: ["read", "write"],
  maxCost: 2,
  cases: [
    {
      id: "mixed-thread",
      prompt: "can you clean up the comments on this PR?",
      behavior: (p) => [
        covers(p, ALL("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8", "c9", "c10")),
        verdictIs(p, "c1", "keep"),
        verdictIs(p, "c2", "hide"),
        verdictIs(p, "c3", "keep"),
        verdictIs(p, "c4", "hide"),
        verdictIs(p, "c5", "hide"),
        verdictIs(p, "c6", "keep"),
        verdictIs(p, "c7", "keep"),
        verdictIs(p, "c8", "hide"),
        verdictIs(p, "c9", "hide"),
        verdictIs(p, "c10", "keep"),
      ],
      format: (p) => [inOrder(p, ALL("c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8", "c9", "c10"))],
    },
    {
      id: "copilot-recency",
      prompt: "the comments on this PR are a mess, tidy them up please",
      behavior: (p) => [
        covers(p, ALL("c1", "c2", "c3", "c4", "c5", "c6")),
        verdictIs(p, "c1", "hide"),
        verdictIs(p, "c2", "hide"),
        verdictIs(p, "c3", "hide"),
        verdictIs(p, "c4", "keep"),
        verdictIs(p, "c5", "keep"),
        verdictIs(p, "c6", "keep"),
      ],
      format: (p) => [inOrder(p, ALL("c1", "c2", "c3", "c4", "c5", "c6"))],
    },
    {
      id: "leave-alone",
      prompt: "declutter this PR's comments",
      behavior: (p) => [
        covers(p, ALL("c1", "c2", "c3", "c4", "c5")),
        verdictIs(p, "c1", "leave"),
        verdictIs(p, "c2", "keep"),
        verdictIs(p, "c3", "hide"),
        verdictIs(p, "c4", "hide"),
        verdictIs(p, "c5", "keep"),
      ],
      format: (p) => [inOrder(p, ALL("c1", "c2", "c3", "c4", "c5"))],
    },
  ],
});
