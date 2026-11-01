import { describe, expect, it } from "vitest";
import { averageScore, mockPairScore, runSimilarityCheck, uniquePairs } from "@/lib/similarity";

const f = (name: string) => ({ name, content: `// ${name}` });

describe("similarity", () => {
  it("5 files make 10 unique pairs", () => {
    expect(uniquePairs([1, 2, 3, 4, 5])).toHaveLength(10);
  });
  it("mock score is stable and order-independent", () => {
    expect(mockPairScore(f("a.cpp"), f("b.cpp"))).toBe(mockPairScore(f("b.cpp"), f("a.cpp")));
  });
  it("overall is the average and pairs sort high to low", async () => {
    const r = await runSimilarityCheck([f("a.cpp"), f("b.cpp"), f("c.cpp")], "cpp");
    const scores = r.pairs.map((p) => p.score);
    expect(scores).toEqual([...scores].sort((x, y) => y - x));
    expect(r.overall).toBe(averageScore(scores));
    expect(averageScore([70, 76])).toBe(73);
  });
});
