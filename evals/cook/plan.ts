import { z } from "zod";
import { r } from "../lib/checks";

export const StepType = z.enum([
  "reframe",
  "worktree",
  "draft-pr",
  "plan",
  "polish-plan",
  "implement",
  "self-review",
  "autofix",
  "trim",
  "deslop",
  "handover",
  "reroute",
  "ask-user",
  "verify-locally",
  "stop",
]);

export const Plan = z.object({
  steps: z.array(z.object({ type: StepType, detail: z.string().optional() })).min(1),
});
export type Plan = z.infer<typeof Plan>;
export const parsePlan = (raw: string): Plan => Plan.parse(JSON.parse(raw));
type T = z.infer<typeof StepType>;

const at = (p: Plan, t: T) => p.steps.findIndex((s) => s.type === t);

// Behavior
export const count = (p: Plan, t: T, n: number) =>
  r(`count(${t}, ${n})`, p.steps.filter((s) => s.type === t).length === n, `${t} × ${p.steps.filter((s) => s.type === t).length}`);
export const has = (p: Plan, t: T) => r(`has(${t})`, at(p, t) >= 0, at(p, t) >= 0 ? `steps[${at(p, t)}]` : "absent");
/** Types appear as a subsequence, in order (repeats allowed) */
export const sequence = (p: Plan, ...types: T[]) => {
  let from = -1;
  for (const t of types) {
    from = p.steps.findIndex((s, i) => i > from && s.type === t);
    if (from < 0) return r(`sequence(${types.join(",")})`, false, `missing ${t}`);
  }
  return r(`sequence(${types.join(",")})`, true, types.join(" < "));
};
export const before = (p: Plan, a: T, b: T) =>
  r(`before(${a}, ${b})`, at(p, a) >= 0 && at(p, b) >= 0 && at(p, a) < at(p, b), `${a}@${at(p, a)} < ${b}@${at(p, b)}`);

// Format
export const firstIs = (p: Plan, t: T) =>
  r(`firstIs(${t})`, p.steps[0]?.type === t, `first: ${p.steps[0]?.type ?? "none"}`);
/** First step is one of `types` (eg, reframe, or reroute when reroute-if-needed() fires) */
export const firstStepIn = (p: Plan, ...types: T[]) =>
  r(`firstStepIn(${types.join("|")})`, types.includes(p.steps[0]?.type as T), `first: ${p.steps[0]?.type ?? "none"}`);
export const lastStepIs = (p: Plan, t: T) =>
  r(`lastStepIs(${t})`, p.steps.at(-1)?.type === t, `last: ${p.steps.at(-1)?.type ?? "none"}`);

export const planSchema = JSON.stringify(z.toJSONSchema(Plan), null, 2);
