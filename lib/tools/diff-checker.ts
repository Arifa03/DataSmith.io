import { diffLines, type Change } from "diff";

export type DiffLanguage = "json" | "javascript" | "typescript" | "sql" | "yaml" | "plain";

export interface DiffOptions {
  ignoreWhitespace: boolean;
  caseSensitive: boolean;
  semanticJson: boolean;
}

export type LineType = "added" | "removed" | "unchanged";

export interface LineWithType {
  line: string;
  type: LineType;
}

export interface DiffResult {
  additions: number;
  removals: number;
  modifications: number;
  linesA: LineWithType[];
  linesB: LineWithType[];
  durationMs: number;
}

function normalize(text: string, options: DiffOptions): string {
  let t = text;
  if (options.ignoreWhitespace) {
    t = t
      .split("\n")
      .map((line) => line.trimEnd())
      .join("\n");
  }
  if (!options.caseSensitive) {
    t = t.toLowerCase();
  }
  return t;
}

export function computeDiff(
  textA: string,
  textB: string,
  options: DiffOptions
): DiffResult {
  const start = performance.now();
  const normA = normalize(textA, options);
  const normB = normalize(textB, options);
  const changes = diffLines(normA, normB);
  const durationMs = Math.round(performance.now() - start);

  const linesA: LineWithType[] = [];
  const linesB: LineWithType[] = [];
  let additions = 0;
  let removals = 0;
  let modifications = 0;

  for (const change of changes) {
    const lineStr = change.value ?? "";
    const lineList = lineStr.endsWith("\n")
      ? lineStr.slice(0, -1).split("\n")
      : lineStr.split("\n").filter((s) => s.length > 0 || lineStr === "");
    if (lineList.length === 0 && lineStr.length > 0) lineList.push(lineStr);

    if (change.added) {
      for (const line of lineList) {
        linesB.push({ line, type: "added" });
        additions++;
      }
    } else if (change.removed) {
      for (const line of lineList) {
        linesA.push({ line, type: "removed" });
        removals++;
      }
    } else {
      for (const line of lineList) {
        linesA.push({ line, type: "unchanged" });
        linesB.push({ line, type: "unchanged" });
      }
    }
  }

  const total = additions + removals;
  modifications = Math.min(additions, removals);
  additions -= modifications;
  removals -= modifications;

  return {
    additions,
    removals,
    modifications,
    linesA,
    linesB,
    durationMs,
  };
}

export function prettyPrintJson(text: string): string {
  try {
    const parsed = JSON.parse(text);
    return JSON.stringify(parsed, null, 2);
  } catch {
    return text;
  }
}
