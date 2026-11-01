import type { CheckResult, PairResult, SourceFile } from "@/lib/similarity";

type EnginePairComparison = {
  file1: string;
  file2: string;
  similarity_score: number;
};

export type EngineResponse = {
  overall_score: number;
  pair_comparisons: EnginePairComparison[];
};

function fileName(filePath: string): string {
  return filePath.split(/[\\/]/).pop() ?? filePath;
}

export function toCheckResult(response: EngineResponse, selectedFiles: SourceFile[]): CheckResult {
  const filesByName = new Map(selectedFiles.map((file) => [file.name, file]));

  const pairs: PairResult[] = response.pair_comparisons.flatMap((comparison) => {
    const first = filesByName.get(fileName(comparison.file1));
    const second = filesByName.get(fileName(comparison.file2));
    if (!first || !second) return [];

    return [
      {
        a: first,
        b: second,
        score: comparison.similarity_score,
      },
    ];
  });

  return {
    overall: response.overall_score,
    pairs,
    fileType: "cpp",
  };
}

export async function runPlagiarismScan(selectedFiles: File[]): Promise<EngineResponse> {
  const formData = new FormData();
  selectedFiles.forEach((file) => formData.append("files", file));

  for (const [key, value] of formData.entries()) {
    console.log("[plagiarism] FormData entry:", key, value instanceof File ? value.name : value);
  }

  console.time("ScanDuration");
  try {
    let response: Response;
    try {
      response = await fetch("http://localhost:5000/api/scan", {
        method: "POST",
        body: formData,
      });
    } catch (networkError) {
      console.error("[plagiarism] Network/CORS failure:", networkError);
      throw new Error("Unable to reach the plagiarism backend. Check that it is running and CORS is enabled.");
    }

    const responseText = await response.text();
    let payload: EngineResponse | { error?: string };
    try {
      payload = JSON.parse(responseText) as EngineResponse | { error?: string };
    } catch (parseError) {
      console.error("[plagiarism] Frontend JSON parsing failure:", parseError, responseText);
      throw new Error("The plagiarism backend returned invalid JSON.");
    }

    if (!response.ok) {
      const message = "error" in payload && payload.error ? payload.error : "The plagiarism scan failed.";
      console.error(`[plagiarism] Node server error (${response.status}):`, payload);
      throw new Error(message);
    }

    return payload as EngineResponse;
  } finally {
    console.timeEnd("ScanDuration");
  }
}
