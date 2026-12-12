import { r } from "../lib/checks";

/** Deliverable is the PR body itself (markdown); parse is identity */
export const parseBody = (raw: string): string => raw;

const words = (s: string) => s.split(/\s+/).filter((w) => w !== "").length;

export const wordCountAtMost = (body: string, n: number) =>
  r(`wordCount<=${n}`, words(body) <= n, `${words(body)} words`);

/** Minto lead-in: first line is an h3, at most 12 words, ends with a full stop */
export const leadOk = (body: string) => {
  const first = body.split("\n").find((l) => l.trim() !== "") ?? "";
  const ok = /^###\s+/.test(first) && words(first.replace(/^#+\s*/, "")) <= 12 && first.trim().endsWith(".");
  return r("leadOk", ok, first.slice(0, 80));
};

/** An h2 section follows the lead-in */
export const h2AfterLead = (body: string) => {
  const lines = body.split("\n");
  const lead = lines.findIndex((l) => /^###\s+/.test(l));
  const h2 = lines.findIndex((l, i) => i > lead && lead >= 0 && /^##\s+/.test(l));
  return r("h2AfterLead", lead >= 0 && h2 > lead, `lead@${lead} h2@${h2}`);
};
