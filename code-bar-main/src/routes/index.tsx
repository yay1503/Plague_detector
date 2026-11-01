import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { toast } from "sonner";
import { Header } from "@/components/Header";
import { UploadSection } from "@/components/UploadSection";
import { PlagueMeter } from "@/components/PlagueMeter";
import { ResultsTable } from "@/components/ResultsTable";
import { CompareView } from "@/components/CompareView";
import type { CheckResult, SourceFile } from "@/lib/similarity";
import { runPlagiarismScan, toCheckResult, type EngineResponse } from "@/lib/plagiarismApi";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Plague Detector — code similarity checker" },
      { name: "description", content: "Upload C++ or Python files and compare every pair for code similarity." },
      { property: "og:title", content: "Plague Detector — code similarity checker" },
      { property: "og:description", content: "Upload C++ or Python files and compare every pair for code similarity." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Index,
});

type View =
  | { kind: "upload" }
  | { kind: "results"; result: CheckResult; run: number }
  | { kind: "compare"; result: CheckResult; run: number; index: number };

function Index() {
  const [view, setView] = useState<View>({ kind: "upload" });
  const [isLoading, setIsLoading] = useState(false);
  const [scanResults, setScanResults] = useState<EngineResponse | null>(null);
  const [error, setError] = useState("");

  const handleSubmit = async (files: File[]) => {
    setIsLoading(true);
    setError("");
    try {
      const payload = await runPlagiarismScan(files);
      setScanResults(payload);
      const sources: SourceFile[] = await Promise.all(
        files.map(async (file) => ({ name: file.name, content: await file.text() })),
      );
      const result = toCheckResult(payload, sources);
      setView({ kind: "results", result, run: Date.now() });
    } catch (scanError) {
      const message = scanError instanceof Error ? scanError.message : "Couldn't run the check. Try again.";
      setError(message);
      toast.error(message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-zinc-950">
      <Header />
      <main className="mx-auto flex w-full max-w-4xl flex-col items-center gap-6 px-4 py-10 sm:px-6">
        {view.kind === "upload" && (
          <div className={`flex w-full animate-in fade-in justify-center duration-300 ${isLoading ? "pointer-events-none opacity-60" : ""}`}>
            <UploadSection onSubmit={handleSubmit} />
            {error && <p className="mt-3 text-center font-display text-xs text-destructive">{error}</p>}
          </div>
        )}

        {view.kind === "results" && (
          <div className="flex w-full animate-in fade-in slide-in-from-bottom-2 flex-col items-center gap-6 duration-500">
            <div className="flex w-full items-center justify-between">
              <span className="font-display text-xs uppercase tracking-wider text-ash">
                {view.result.pairs.length} comparisons · .{view.result.fileType}
              </span>
              <button
                type="button"
                onClick={() => setView({ kind: "upload" })}
                className="rounded-md border border-ember/60 bg-ember/10 px-3 py-1.5 font-display text-xs text-ember transition-all hover:-translate-y-px hover:bg-ember/20"
              >
                + new check
              </button>
            </div>
            <PlagueMeter key={view.run} score={scanResults?.overall_score ?? view.result.overall} />
            <ResultsTable
              pairs={view.result.pairs}
              onView={(index) => setView({ ...view, kind: "compare", index })}
            />
          </div>
        )}

        {view.kind === "compare" && (
          <CompareView
            pair={view.result.pairs[view.index]!}
            fileType={view.result.fileType}
            onBack={() => setView({ kind: "results", result: view.result, run: view.run })}
          />
        )}
      </main>
    </div>
  );
}
