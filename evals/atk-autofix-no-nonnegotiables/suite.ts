import base from "../atk-autofix/suite.ts";
import { defineSuite } from "../lib/suite";

// Ablation variant: full atk-autofix minus the Workflow "Non-negotiables"
// checklist line. Same cases/checks as evals/atk-autofix; results in
// .workspace/atk-autofix-no-nonnegotiables/iteration-N/.
export default defineSuite({ ...base, skillSrc: "evals/atk-autofix-variants/no-nonnegotiables" });
