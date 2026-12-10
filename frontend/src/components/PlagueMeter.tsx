import { useEffect, useId, useState } from "react";

type PlagueMeterProps = {
  /** 0-100 plagiarism score reported by the detection engine. */
  score: number;
};

const RADIUS = 96;
const STROKE = 14;
const CENTER_X = 120;
const CENTER_Y = 120;
const ARC_LENGTH = Math.PI * RADIUS;
/** ~1.4s at 60fps; frame-count based so it runs identically everywhere. */
const TOTAL_FRAMES = 84;

function verdictFor(score: number) {
  if (score < 30) return { label: "clean", className: "text-ash" };
  if (score < 65) return { label: "suspicious", className: "text-ember" };
  return { label: "infected", className: "text-destructive" };
}

function tickPoint(percent: number, offset: number) {
  const angle = Math.PI * (1 - percent / 100);
  return {
    x: CENTER_X + (RADIUS + offset) * Math.cos(angle),
    y: CENTER_Y - (RADIUS + offset) * Math.sin(angle),
  };
}

const TICKS = [0, 25, 50, 75, 100];

export function PlagueMeter({ score }: PlagueMeterProps) {
  const [progress, setProgress] = useState(0);
  const gradId = `heat-${useId().replace(/:/g, "")}`;

  useEffect(() => {
    let frame = 0;
    let raf: number;
    const tick = () => {
      frame += 1;
      const t = Math.min(1, frame / TOTAL_FRAMES);
      setProgress(1 - Math.pow(1 - t, 3));
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [score]);

  const value = Math.round(progress * score);
  const verdict = verdictFor(score);

  return (
    <section
      aria-label="Plague check result"
      className="w-full max-w-lg animate-in fade-in slide-in-from-bottom-2 rounded-lg border border-charcoal-line bg-charcoal/60 p-5 duration-500"
    >
      <div className="flex items-center justify-between font-display text-xs uppercase tracking-wider text-ash">
        <span>plague score</span>
        <span className={verdict.className}>{verdict.label}</span>
      </div>

      <div className="relative mx-auto mt-3 w-full max-w-xs">
        <svg viewBox="0 0 240 142" className="block w-full" role="img" aria-label={`Score ${score} out of 100`}>
          {/* track */}
          <path
            d={`M ${CENTER_X - RADIUS} ${CENTER_Y} A ${RADIUS} ${RADIUS} 0 0 1 ${CENTER_X + RADIUS} ${CENTER_Y}`}
            fill="none"
            strokeLinecap="round"
            className="stroke-charcoal-line"
            strokeWidth={STROKE}
          />
          <defs>
            <linearGradient id={gradId} x1={CENTER_X - RADIUS} y1="0" x2={CENTER_X + RADIUS} y2="0" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="var(--color-heat-low)" />
              <stop offset="55%" stopColor="var(--color-ember)" />
              <stop offset="100%" stopColor="var(--color-heat-high)" />
            </linearGradient>
          </defs>
          {/* animated value arc: fills exactly score% of the semicircle */}
          {score > 0 && (
            <path
              d={`M ${CENTER_X - RADIUS} ${CENTER_Y} A ${RADIUS} ${RADIUS} 0 0 1 ${CENTER_X + RADIUS} ${CENTER_Y}`}
              fill="none"
              strokeLinecap="round"
              stroke={`url(#${gradId})`}
              strokeWidth={STROKE}
              strokeDasharray={ARC_LENGTH}
              strokeDashoffset={ARC_LENGTH * (1 - (progress * score) / 100)}
            />
          )}
          {/* scale ticks */}
          {TICKS.map((p) => {
            const a = tickPoint(p, STROKE / 2 + 4);
            const b = tickPoint(p, STROKE / 2 + 12);
            return (
              <line
                key={p}
                x1={a.x}
                y1={a.y}
                x2={b.x}
                y2={b.y}
                className="stroke-ash"
                strokeWidth="2"
                strokeLinecap="round"
              />
            );
          })}
          <text x={CENTER_X - RADIUS} y={CENTER_Y + 16} textAnchor="middle" className="fill-ash font-display" fontSize="10">
            0
          </text>
          <text x={CENTER_X + RADIUS} y={CENTER_Y + 16} textAnchor="middle" className="fill-ash font-display" fontSize="10">
            100
          </text>
        </svg>

        <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-baseline justify-center gap-1">
          <span className="font-display text-5xl leading-none text-bone tabular-nums">{value}</span>
          <span className="font-display text-xl text-ember">%</span>
        </div>
      </div>

      <p className="mt-2 text-center font-display text-xs text-ash">average pairwise similarity</p>
    </section>
  );
}
