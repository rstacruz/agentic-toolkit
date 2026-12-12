import base from "../atk-autofix/suite.ts";
import { defineSuite } from "../lib/suite";

// Ablation variant: goals/assertions-only atk-autofix. Same cases/checks as
// evals/atk-autofix; results land in .workspace/atk-autofix-goals/.
export default defineSuite({ ...base, skillSrc: "evals/atk-autofix-variants/goals" });
