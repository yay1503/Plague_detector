import { useState, useCallback } from "react";
import { Bug, ExternalLink, RotateCcw } from "lucide-react";
import DropZone from "./components/DropZone";
import ScoreHeader from "./components/ScoreHeader";
import DiffViewer from "./components/DiffViewer";
import { Button } from "./components/ui/Button";

/* ──────────────────────────────────────────────
   Mock backend response — replace with real API
   ────────────────────────────────────────────── */
const MOCK_RESULT = {
  similarity_score: 73.4,
  tokens_compared: 2847,
  matches: [
    {
      label: "AST: func-decl",
      file1Lines: [3, 4, 5, 6, 7],
      file2Lines: [5, 6, 7, 8, 9],
    },
    {
      label: "AST: for-loop",
      file1Lines: [12, 13, 14, 15],
      file2Lines: [14, 15, 16, 17],
    },
    {
      label: "AST: if-block",
      file1Lines: [20, 21, 22],
      file2Lines: [23, 24, 25],
    },
    {
      label: "AST: return-stmt",
      file1Lines: [28, 29],
      file2Lines: [31, 32],
    },
  ],
};

const MOCK_FILE_1 = {
  name: "solution_a.cpp",
  content: `#include <iostream>
#include <vector>
using namespace std;

int findMax(vector<int>& arr) {
    int maxVal = arr[0];
    for (int i = 1; i < arr.size(); i++) {
        if (arr[i] > maxVal) {
            maxVal = arr[i];
        }
    }
    return maxVal;
}

void bubbleSort(vector<int>& arr) {
    int n = arr.size();
    for (int i = 0; i < n - 1; i++) {
        for (int j = 0; j < n - i - 1; j++) {
            if (arr[j] > arr[j + 1]) {
                swap(arr[j], arr[j + 1]);
            }
        }
    }
}

int main() {
    vector<int> data = {64, 25, 12, 22, 11};
    bubbleSort(data);
    cout << "Max: " << findMax(data) << endl;
    for (int x : data)
        cout << x << " ";
    return 0;
}`,
};

const MOCK_FILE_2 = {
  name: "solution_b.cpp",
  content: `#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;

int getMaximum(vector<int>& v) {
    int mx = v[0];
    for (int i = 1; i < v.size(); i++) {
        if (v[i] > mx) {
            mx = v[i];
        }
    }
    return mx;
}

void sortBubble(vector<int>& v) {
    int sz = v.size();
    for (int i = 0; i < sz - 1; i++) {
        for (int j = 0; j < sz - i - 1; j++) {
            if (v[j] > v[j + 1]) {
                swap(v[j], v[j + 1]);
            }
        }
    }
}

int main() {
    vector<int> nums = {64, 25, 12, 22, 11};
    sortBubble(nums);
    cout << "Maximum: " << getMaximum(nums) << endl;
    for (int n : nums)
        cout << n << " ";
    return 0;
}`,
};

export default function Dashboard() {
  const [analysisState, setAnalysisState] = useState("idle"); // idle | loading | done
  const [files, setFiles] = useState({ file1: null, file2: null });
  const [result, setResult] = useState(null);

  const handleFilesAccepted = useCallback((uploadedFiles) => {
    setFiles(uploadedFiles);
    // Simulate backend call
    setAnalysisState("loading");
    setTimeout(() => {
      setResult(MOCK_RESULT);
      setAnalysisState("done");
    }, 1500);
  }, []);

  const handleReset = () => {
    setAnalysisState("idle");
    setFiles({ file1: null, file2: null });
    setResult(null);
  };

  const handleLoadDemo = () => {
    setFiles({ file1: MOCK_FILE_1, file2: MOCK_FILE_2 });
    setAnalysisState("loading");
    setTimeout(() => {
      setResult(MOCK_RESULT);
      setAnalysisState("done");
    }, 1500);
  };

  const displayFile1 = files.file1 || (analysisState === "done" ? MOCK_FILE_1 : null);
  const displayFile2 = files.file2 || (analysisState === "done" ? MOCK_FILE_2 : null);

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100">
      {/* ───── Navbar ───── */}
      <header className="sticky top-0 z-50 border-b border-zinc-800/80 bg-zinc-950/80 backdrop-blur-xl">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4">
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-violet-600 to-fuchsia-600 shadow-lg shadow-violet-500/20">
              <Bug className="h-4 w-4 text-white" />
            </div>
            <span className="text-sm font-semibold tracking-tight text-zinc-200">
              Plague Detector
            </span>
            <span className="rounded-full bg-zinc-800 px-2 py-0.5 text-[10px] font-medium text-zinc-500 border border-zinc-700/50">
              v1.0
            </span>
          </div>

          <div className="flex items-center gap-2">
            {analysisState === "done" && (
              <Button variant="ghost" size="sm" onClick={handleReset}>
                <RotateCcw className="h-3.5 w-3.5" />
                Reset
              </Button>
            )}
            <a
              href="https://github.com"
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-lg p-2 text-zinc-500 transition-colors hover:bg-zinc-800 hover:text-zinc-300"
            >
              <ExternalLink className="h-4 w-4" />
            </a>
          </div>
        </div>
      </header>

      {/* ───── Main Content ───── */}
      <main className="mx-auto max-w-6xl space-y-6 px-4 py-8">
        {/* Drop Zone */}
        <section>
          <DropZone onFilesAccepted={handleFilesAccepted} />
          {analysisState === "idle" && (
            <div className="mt-3 flex justify-center">
              <button
                onClick={handleLoadDemo}
                className="text-xs text-zinc-600 hover:text-violet-400 transition-colors underline underline-offset-4 decoration-zinc-700 hover:decoration-violet-500 cursor-pointer"
              >
                or load a demo comparison →
              </button>
            </div>
          )}
        </section>

        {/* Loading State */}
        {analysisState === "loading" && (
          <div className="flex flex-col items-center gap-4 py-16">
            <div className="relative h-12 w-12">
              <div className="absolute inset-0 rounded-full border-2 border-zinc-800" />
              <div className="absolute inset-0 animate-spin rounded-full border-2 border-transparent border-t-violet-500" />
            </div>
            <div className="text-center">
              <p className="text-sm font-medium text-zinc-300">
                Analyzing structural similarity…
              </p>
              <p className="mt-1 text-xs text-zinc-600">
                Parsing ASTs and computing Jaccard coefficient
              </p>
            </div>
          </div>
        )}

        {/* Results */}
        {analysisState === "done" && result && (
          <>
            {/* Score */}
            <section>
              <ScoreHeader
                score={result.similarity_score}
                matchCount={result.matches.length}
                tokensCompared={result.tokens_compared}
              />
            </section>

            {/* Diff viewer */}
            <section>
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-sm font-medium text-zinc-400">
                  Structural Comparison
                </h2>
                <span className="text-xs text-zinc-600">
                  {result.matches.length} region{result.matches.length !== 1 ? "s" : ""} flagged
                </span>
              </div>
              <DiffViewer
                file1={displayFile1}
                file2={displayFile2}
                matches={result.matches}
              />
            </section>

            {/* Match Legend */}
            <section className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-4">
              <p className="mb-3 text-xs font-medium uppercase tracking-widest text-zinc-600">
                Match Regions
              </p>
              <div className="flex flex-wrap gap-2">
                {result.matches.map((m, i) => (
                  <div
                    key={i}
                    className="flex items-center gap-2 rounded-lg border border-red-500/20 bg-red-500/5 px-3 py-1.5"
                  >
                    <div className="h-2 w-2 rounded-full bg-red-500" />
                    <span className="font-mono text-[11px] text-red-400">
                      {m.label}
                    </span>
                    <span className="text-[10px] text-zinc-600">
                      L{m.file1Lines[0]}–{m.file1Lines[m.file1Lines.length - 1]} ↔ L
                      {m.file2Lines[0]}–{m.file2Lines[m.file2Lines.length - 1]}
                    </span>
                  </div>
                ))}
              </div>
            </section>
          </>
        )}
      </main>

      {/* ───── Footer ───── */}
      <footer className="mt-auto border-t border-zinc-800/60 py-6">
        <p className="text-center text-xs text-zinc-700">
          Plague Detector — C++ Plagiarism Detection Engine
        </p>
      </footer>
    </div>
  );
}
