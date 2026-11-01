/**
 * Similarity engine boundary. Swap `runSimilarityCheck` for a backend call later;
 * the rest of the UI only depends on the `CheckResult` shape.
 */
export type SourceFileType = "cpp" | "py";

export type SourceFile = { name: string; content: string };

export type PairResult = { a: SourceFile; b: SourceFile; score: number };

export type CheckResult = { overall: number; pairs: PairResult[]; fileType: SourceFileType };

export function hasExtension(name: string, type: SourceFileType): boolean {
  return name.toLowerCase().endsWith(`.${type}`);
}

/** All unique unordered pairs: n*(n-1)/2. */
export function uniquePairs<T>(items: T[]): [T, T][] {
  const out: [T, T][] = [];
  for (let i = 0; i < items.length; i++)
    for (let j = i + 1; j < items.length; j++) out.push([items[i] as T, items[j] as T]);
  return out;
}

/** Stable 0-100 mock score, independent of pair order. */
export function mockPairScore(a: SourceFile, b: SourceFile): number {
  const key = [a.name + a.content.length, b.name + b.content.length].sort().join("|");
  let h = 2166136261;
  for (let i = 0; i < key.length; i++) {
    h ^= key.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0) % 101;
}

export function averageScore(scores: number[]): number {
  if (scores.length === 0) return 0;
  return Math.round(scores.reduce((s, x) => s + x, 0) / scores.length);
}

export async function runSimilarityCheck(
  files: SourceFile[],
  fileType: SourceFileType,
): Promise<CheckResult> {
  const pairs = uniquePairs(files)
    .map(([a, b]) => ({ a, b, score: mockPairScore(a, b) }))
    .sort((x, y) => y.score - x.score);
  return { overall: averageScore(pairs.map((p) => p.score)), pairs, fileType };
}
