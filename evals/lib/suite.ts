export type Result = { name: string; passed: boolean; evidence: string };

export type Case<O> = {
  id: string;
  prompt: string;
  /** Remote fixture name or dir under fixtures/; default = id */
  fixture?: string;
  /** Both arms */
  behavior?: (out: O) => Result[];
  /** with_skill only; conventions for actions this case expects */
  format?: (out: O) => Result[];
  /** Prose criteria for the LLM judge, added to the suite's; the judge runs only when the combined list is non-empty */
  judge?: string[];
};

export type RemoteFixture = { repo: string; sha: string; tag?: string; license?: string; exclude?: string[] };

export type Suite<O> = {
  skill: string;
  /** Skill source when it does not live in repo skills/<skill>: absolute, or relative to the repo root (eg, an ablation variant under evals/); copied to .omp/skills/<skill> */
  skillSrc?: string;
  /** Path under outputs/, same for both arms */
  deliverable: string;
  /** Throws if unusable */
  parse: (raw: string) => O;
  /** Extra files written into the staged input */
  files?: Record<string, string>;
  /** omp --tools */
  tools: string[];
  /** USD per run */
  maxCost: number;
  /** with_skill; conventions that apply to every case */
  format?: (out: O) => Result[];
  /** Behavior criteria for every case, judged alongside the case's own */
  judge?: string[];
  fixtures?: Record<string, RemoteFixture>;
  cases: Case<O>[];
};

export const defineSuite = <O>(s: Suite<O>) => s;
