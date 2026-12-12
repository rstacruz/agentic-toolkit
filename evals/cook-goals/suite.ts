import base from "../cook/suite.ts";
import { defineSuite } from "../lib/suite";
import type { Plan } from "../cook/plan.ts";

// Ablation variant: goals-only /cook. Same cases/checks as evals/cook;
// results land in .workspace/cook-goals/iteration-N/.
export default defineSuite<Plan>({ ...base, skillSrc: "evals/cook-variants/goals" });
