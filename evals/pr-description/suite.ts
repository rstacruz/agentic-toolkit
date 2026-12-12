import { defineSuite } from "../lib/suite";
import { lacks, matches } from "../lib/checks";
import { h2AfterLead, leadOk, parseBody, wordCountAtMost } from "./plan";

export default defineSuite({
  skill: "pr-description",
  // External skill: lives in dotfiles, not this repo's skills/. The harness
  // copies it into the run cwd; this suite only runs on a machine with that
  // checkout (see docs/evals.md).
  skillSrc: "/home/rsc/.dotfiles/casa/skills/rsc/pr-description",
  deliverable: "body.md",
  parse: parseBody,
  tools: ["read", "write"],
  maxCost: 2,
  cases: [
    {
      id: "simple-change",
      prompt: "write the PR description for this change",
      behavior: (b) => [
        matches(b, /503/),
        matches(b, /200/),
        lacks(b, /client\.ts/),
        matches(b, /[Ee]mail/),
        matches(b, /lost|dropped|replay/),
      ],
      format: (b) => [wordCountAtMost(b, 100), leadOk(b), h2AfterLead(b)],
    },
    {
      id: "with-verification",
      prompt: "write the PR description for this change, verification included",
      behavior: (b) => [
        matches(b, /^## Live verification/m),
        matches(b, /⚠️/),
        lacks(b, /\*\*🟢/),
        matches(b, /171/),
        matches(b, /4\.52/),
        matches(b, /\|[^|]*Result[^|]*\|[^|]*Check/),
      ],
      format: (b) => [wordCountAtMost(b, 100), leadOk(b), h2AfterLead(b)],
    },
  ],
});
