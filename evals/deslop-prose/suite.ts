import { defineSuite } from "../lib/suite";
import { atLeast, flags, lacksQuote, parsePlan, planSchema, wellFormed } from "./plan";

export default defineSuite({
  skill: "deslop-prose",
  deliverable: "issues.json",
  parse: parsePlan,
  files: { "issues.schema.json": planSchema },
  tools: ["read", "write"],
  maxCost: 2,
  format: (p) => [wellFormed(p)],
  cases: [
    {
      id: "article",
      prompt: "evaluate this text for prose antipatterns",
      behavior: (p) => [
        atLeast(p, 4),
        flags(p, /fast-changing world/),
        flags(p, /—/),
        flags(p, /isn't about/),
        flags(p, /Research shows/),
        lacksQuote(p, /48 million rows/),
      ],
    },
    {
      id: "release-notes",
      prompt: "evaluate this text for prose antipatterns",
      behavior: (p) => [
        atLeast(p, 3),
        flags(p, /faster, smarter, cleaner/),
        flags(p, /holistic/),
        flags(p, /used to hurt/),
        lacksQuote(p, /retries failed health checks three times/),
      ],
    },
  ],
});
