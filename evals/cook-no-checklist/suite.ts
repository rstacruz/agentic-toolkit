import base from "../cook/suite.ts";
import { defineSuite } from "../lib/suite";
import type { Plan } from "../cook/plan.ts";

// Ablation variant: full /cook minus the implement() end-of-run checklist
// (verify loop kept). Same cases/checks as evals/cook; results in
// .workspace/cook-no-checklist/iteration-N/.
export default defineSuite<Plan>({ ...base, skillSrc: "evals/cook-variants/no-checklist" });
