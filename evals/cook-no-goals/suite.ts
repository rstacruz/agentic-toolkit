import base from "../cook/suite.ts";
import { defineSuite } from "../lib/suite";
import type { Plan } from "../cook/plan.ts";

// Ablation variant: full /cook minus its Goals section. Same cases/checks as
// evals/cook; results in .workspace/cook-no-goals/iteration-N/.
export default defineSuite<Plan>({ ...base, skillSrc: "evals/cook-variants/no-goals" });
