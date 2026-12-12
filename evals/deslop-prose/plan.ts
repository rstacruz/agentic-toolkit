import { z } from "zod";
import { r } from "../lib/checks";

export const Plan = z.object({
  issues: z.array(
    z.object({
      quote: z.string().min(1),
      antipattern: z.string().min(1),
      priority: z.enum(["P1", "P2", "P3"]),
      suggestion: z.string().min(1),
    }),
  ),
});
export type Plan = z.infer<typeof Plan>;
export const parsePlan = (raw: string): Plan => Plan.parse(JSON.parse(raw));

/** Some flagged issue quotes text matching `re` */
export const flags = (p: Plan, re: RegExp) =>
  r(`flags(${re})`, p.issues.some((i) => re.test(i.quote)), p.issues.map((i) => i.quote.slice(0, 60)).join(" | ") || "no issues");
/** No flagged issue quotes text matching `re` (clean control sentence) */
export const lacksQuote = (p: Plan, re: RegExp) =>
  r(`lacksQuote(${re})`, !p.issues.some((i) => re.test(i.quote)), "clean sentence flagged");
export const atLeast = (p: Plan, n: number) =>
  r(`atLeast(${n} issues)`, p.issues.length >= n, `${p.issues.length} issues`);
/** Format: every issue carries a named antipattern and a usable suggestion */
export const wellFormed = (p: Plan) =>
  r(
    "wellFormed",
    p.issues.every((i) => i.antipattern.trim() !== "" && i.suggestion.trim().length >= 10),
    `${p.issues.length} issues`,
  );

export const planSchema = JSON.stringify(z.toJSONSchema(Plan), null, 2);
