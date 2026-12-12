import base from "../atk-autofix/suite.ts";
import { defineSuite } from "../lib/suite";

// Ablation variant: toolbox atk-autofix (Goals + routine contracts, no
// begin() workflow). Same cases/checks as evals/atk-autofix; results in
// .workspace/atk-autofix-catalogue/iteration-N/.
export default defineSuite({ ...base, skillSrc: "evals/atk-autofix-variants/catalogue" });
