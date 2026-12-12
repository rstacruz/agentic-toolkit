import base from "../cook/suite.ts";
import { defineSuite } from "../lib/suite";
import type { Plan } from "../cook/plan.ts";

// Ablation variant: toolbox /cook (Goals + routine contracts, no Workflow).
// Same cases/checks as evals/cook; results in .workspace/cook-catalogue/.
export default defineSuite<Plan>({ ...base, skillSrc: "evals/cook-variants/catalogue" });
