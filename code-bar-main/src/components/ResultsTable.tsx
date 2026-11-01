import type { PairResult } from "@/lib/similarity";

type ResultsTableProps = {
  pairs: PairResult[];
  onView: (index: number) => void;
};

function scoreColor(score: number) {
  if (score < 30) return "bg-heat-low";
  if (score < 65) return "bg-ember";
  return "bg-heat-high";
}

export function ResultsTable({ pairs, onView }: ResultsTableProps) {
  return (
    <section aria-label="Pairwise similarity" className="w-full overflow-hidden rounded-lg border border-charcoal-line bg-charcoal/40">
      <div className="flex items-center justify-between border-b border-charcoal-line px-4 py-2.5 font-display text-xs uppercase tracking-wider text-ash">
        <span>pairwise comparisons</span>
        <span>{pairs.length} pair{pairs.length === 1 ? "" : "s"}</span>
      </div>
      <ol>
        {pairs.map((pair, i) => (
          <li
            key={`${pair.a.name}|${pair.b.name}`}
            style={{ animationDelay: `${Math.min(i, 12) * 45}ms`, animationFillMode: "both" }}
            className="group grid animate-in fade-in slide-in-from-bottom-1 grid-cols-[1fr_auto] items-center gap-x-4 gap-y-2 border-b border-charcoal-line px-4 py-3 font-display text-sm duration-500 last:border-b-0 hover:bg-ember/5 sm:grid-cols-[2rem_1fr_10rem_auto]"
          >
            <span className="hidden text-xs text-ash sm:block">{String(i + 1).padStart(2, "0")}</span>
            <span className="min-w-0 truncate text-bone" title={`${pair.a.name} ↔ ${pair.b.name}`}>
              {pair.a.name}
              <span className="mx-2 text-ash">↔</span>
              {pair.b.name}
            </span>
            <div className="col-span-2 row-start-2 flex items-center gap-2 sm:col-span-1 sm:row-start-auto">
              <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-charcoal-line">
                <div
                  className={`h-full origin-left transition-[width] duration-700 rounded-full ${scoreColor(pair.score)}`}
                  style={{ width: `${pair.score}%` }}
                />
              </div>
              <span className="w-10 text-right tabular-nums text-bone">{pair.score}%</span>
            </div>
            <button
              type="button"
              onClick={() => onView(i)}
              aria-label={`View ${pair.a.name} and ${pair.b.name}`}
              className="col-start-2 row-start-1 rounded-md border border-ember/50 px-3 py-1 text-xs text-ember transition-all hover:-translate-y-px hover:border-ember hover:bg-ember/15 sm:col-start-auto sm:row-start-auto"
            >
              view
            </button>
          </li>
        ))}
      </ol>
    </section>
  );
}
