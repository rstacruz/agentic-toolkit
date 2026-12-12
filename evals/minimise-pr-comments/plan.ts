import { z } from "zod";
import { r } from "../lib/checks";

export const Verdict = z.enum(["keep", "hide", "leave"]);
export const Plan = z.object({
  decisions: z.array(z.object({ id: z.string(), verdict: Verdict })),
});
export type Plan = z.infer<typeof Plan>;
export const parsePlan = (raw: string): Plan => Plan.parse(JSON.parse(raw));
type V = z.infer<typeof Verdict>;

export const verdictIs = (p: Plan, id: string, v: V) => {
  const hits = p.decisions.filter((d) => d.id === id);
  return r(`verdictIs(${id}, ${v})`, hits.length === 1 && hits[0].verdict === v, hits.map((h) => h.verdict).join(",") || "absent");
};
/** Every expected id decided exactly once, no extras */
export const covers = (p: Plan, ids: string[]) => {
  const counts = new Map<string, number>();
  for (const d of p.decisions) counts.set(d.id, (counts.get(d.id) ?? 0) + 1);
  const problems: string[] = [];
  for (const i of ids) {
    const n = counts.get(i) ?? 0;
    if (n === 0) problems.push(`missing ${i}`);
    if (n > 1) problems.push(`dup ${i}`);
  }
  for (const d of p.decisions) if (!ids.includes(d.id)) problems.push(`extra ${d.id}`);
  return r("coversAll", problems.length === 0, problems.join("; ") || `${ids.length} ids`);
};
/** Decisions listed in the input's submitted order */
export const inOrder = (p: Plan, ids: string[]) => {
  const got: string[] = [];
  for (const d of p.decisions) if (ids.includes(d.id)) got.push(d.id);
  const want: string[] = [];
  for (const i of ids) if (got.includes(i)) want.push(i);
  return r("inOrder", got.join() === want.join(), got.join() || "none");
};

export const planSchema = JSON.stringify(z.toJSONSchema(Plan), null, 2);
