import { Progress, getBarColor } from "./ui/Progress";
import { Badge } from "./ui/Badge";
import { Card, CardContent } from "./ui/Card";
import {
  ShieldAlert,
  ShieldCheck,
  ShieldQuestion,
  TrendingUp,
  GitCompareArrows,
  Hash,
} from "lucide-react";

function cn(...classes) {
  return classes.filter(Boolean).join(" ");
}

function getSeverity(score) {
  if (score < 30) return { label: "Low Risk", variant: "success", Icon: ShieldCheck };
  if (score <= 70) return { label: "Moderate Risk", variant: "warning", Icon: ShieldQuestion };
  return { label: "High Risk", variant: "destructive", Icon: ShieldAlert };
}

function getScoreColor(score) {
  if (score < 30) return "text-emerald-400";
  if (score <= 70) return "text-amber-400";
  return "text-red-400";
}

/**
 * ScoreHeader — Prominent metric display for the Jaccard Similarity Score.
 *
 * Props:
 *   score: number (0–100)
 *   matchCount: number
 *   tokensCompared: number
 */
export default function ScoreHeader({ score = 0, matchCount = 0, tokensCompared = 0 }) {
  const { label, variant, Icon } = getSeverity(score);

  return (
    <Card className="overflow-hidden border-zinc-800">
      {/* Subtle top gradient accent */}
      <div
        className={cn(
          "h-1 w-full",
          score < 30
            ? "bg-gradient-to-r from-emerald-500/80 to-emerald-400/30"
            : score <= 70
            ? "bg-gradient-to-r from-amber-500/80 to-amber-400/30"
            : "bg-gradient-to-r from-red-500/80 to-red-400/30"
        )}
      />

      <CardContent className="p-6">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          {/* Score display */}
          <div className="flex items-center gap-5">
            <div
              className={cn(
                "flex h-16 w-16 items-center justify-center rounded-2xl border transition-colors",
                score < 30
                  ? "border-emerald-500/30 bg-emerald-500/10"
                  : score <= 70
                  ? "border-amber-500/30 bg-amber-500/10"
                  : "border-red-500/30 bg-red-500/10"
              )}
            >
              <Icon
                className={cn("h-8 w-8", getScoreColor(score))}
              />
            </div>

            <div>
              <p className="text-xs font-medium uppercase tracking-widest text-zinc-500 mb-1">
                Jaccard Similarity Score
              </p>
              <div className="flex items-baseline gap-2">
                <span
                  className={cn(
                    "text-5xl font-bold tracking-tight tabular-nums",
                    getScoreColor(score)
                  )}
                >
                  {score.toFixed(1)}
                </span>
                <span className="text-lg text-zinc-600 font-medium">%</span>
                <Badge variant={variant} className="ml-2">
                  {label}
                </Badge>
              </div>
            </div>
          </div>

          {/* Stats pills */}
          <div className="flex gap-3">
            <div className="flex items-center gap-2 rounded-lg border border-zinc-800 bg-zinc-800/50 px-4 py-2.5">
              <GitCompareArrows className="h-4 w-4 text-zinc-500" />
              <div>
                <p className="text-[10px] uppercase tracking-wider text-zinc-600">Matches</p>
                <p className="text-sm font-semibold text-zinc-200 tabular-nums">{matchCount}</p>
              </div>
            </div>
            <div className="flex items-center gap-2 rounded-lg border border-zinc-800 bg-zinc-800/50 px-4 py-2.5">
              <Hash className="h-4 w-4 text-zinc-500" />
              <div>
                <p className="text-[10px] uppercase tracking-wider text-zinc-600">Tokens</p>
                <p className="text-sm font-semibold text-zinc-200 tabular-nums">{tokensCompared.toLocaleString()}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Progress bar */}
        <div className="mt-6">
          <Progress value={score} showLabel />
        </div>
      </CardContent>
    </Card>
  );
}
