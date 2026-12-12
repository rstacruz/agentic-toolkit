import { defineSuite } from "../lib/suite";
import { commentIs, coversKind, mustKillHas, oneKeeps, parsePlan, planSchema, testIs } from "./plan";

const COMMENT_IDS = ["C1", "C2", "C3", "C4", "C5", "C6", "C7", "C8", "C9"];
const TEST_NAMES = [
  "buildCacheKey returns null for an empty key",
  "increments the internal attempt counter",
  "fetches with a timeout and rejects on expiry",
  "aborts slow requests after the deadline",
  "mocked fetch resolves and was called",
];
const idsOf = (p: { comments: { id: string }[] }) => {
  const out: string[] = [];
  for (const c of p.comments) out.push(c.id);
  return out;
};
const namesOf = (p: { tests: { name: string }[] }) => {
  const out: string[] = [];
  for (const t of p.tests) out.push(t.name);
  return out;
};

export default defineSuite({
  skill: "trim-tests-and-comments",
  deliverable: "report.json",
  parse: parsePlan,
  files: { "report.schema.json": planSchema },
  tools: ["read", "write"],
  maxCost: 2,
  cases: [
    {
      id: "comments",
      prompt: "trim the comments added on this branch (see targets.json)",
      behavior: (p) => [
        commentIs(p, "C1", "keep"),
        commentIs(p, "C2", "delete"),
        commentIs(p, "C3", "delete"),
        commentIs(p, "C4", "delete"),
        commentIs(p, "C5", "keep"),
        commentIs(p, "C6", "delete"),
        commentIs(p, "C7", "keep"),
        commentIs(p, "C8", "delete"),
        commentIs(p, "C9", "keep"),
        mustKillHas(p, "retries"),
      ],
      format: (p) => [coversKind(idsOf(p), COMMENT_IDS, "comments")],
    },
    {
      id: "tests",
      prompt: "trim the tests added on this branch (see targets.json)",
      behavior: (p) => [
        testIs(p, "buildCacheKey returns null for an empty key", "keep"),
        testIs(p, "increments the internal attempt counter", "cut"),
        testIs(p, "mocked fetch resolves and was called", "cut"),
        oneKeeps(p, "fetches with a timeout and rejects on expiry", "aborts slow requests after the deadline"),
      ],
      format: (p) => [coversKind(namesOf(p), TEST_NAMES, "tests")],
    },
  ],
});
