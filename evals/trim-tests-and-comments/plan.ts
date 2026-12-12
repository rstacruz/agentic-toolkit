import { z } from "zod";
import { r } from "../lib/checks";

export const Plan = z.object({
  comments: z.array(z.object({ id: z.string(), action: z.enum(["delete", "keep", "trim"]) })),
  tests: z.array(z.object({ name: z.string(), action: z.enum(["keep", "cut", "consolidate"]) })),
  mustKill: z.array(z.string()),
});
export type Plan = z.infer<typeof Plan>;
export const parsePlan = (raw: string): Plan => Plan.parse(JSON.parse(raw));

export const commentIs = (p: Plan, id: string, a: "delete" | "keep" | "trim") => {
  const hits = p.comments.filter((c) => c.id === id);
  return r(`commentIs(${id}, ${a})`, hits.length === 1 && hits[0].action === a, hits.map((h) => h.action).join(",") || "absent");
};
export const testIs = (p: Plan, name: string, a: "keep" | "cut" | "consolidate") => {
  const hits = p.tests.filter((t) => t.name === name);
  return r(`testIs(${name}, ${a})`, hits.length === 1 && hits[0].action === a, hits.map((h) => h.action).join(",") || "absent");
};
/** Exactly one of the pair keeps; the other is cut or consolidated into it */
export const oneKeeps = (p: Plan, a: string, b: string) => {
  const ta = p.tests.find((t) => t.name === a)?.action;
  const tb = p.tests.find((t) => t.name === b)?.action;
  const ok = (ta === "keep" && (tb === "cut" || tb === "consolidate")) || (tb === "keep" && (ta === "cut" || ta === "consolidate"));
  return r(`oneKeeps(${a} | ${b})`, ok, `${a}=${ta} ${b}=${tb}`);
};
export const mustKillHas = (p: Plan, sym: string) =>
  r(`mustKillHas(${sym})`, p.mustKill.some((m) => m.toLowerCase().includes(sym.toLowerCase())), p.mustKill.join(", ") || "none");
export const coversKind = (got: string[], want: string[], label: string) => {
  const problems: string[] = [];
  for (const w of want) if (!got.includes(w)) problems.push(`missing ${w}`);
  for (const g of got) if (!want.includes(g)) problems.push(`extra ${g}`);
  return r(`covers(${label})`, problems.length === 0, problems.join("; ") || `${want.length} targets`);
};

export const planSchema = JSON.stringify(z.toJSONSchema(Plan), null, 2);
