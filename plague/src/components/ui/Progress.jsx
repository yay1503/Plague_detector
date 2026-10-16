import { forwardRef } from "react";

function cn(...classes) {
  return classes.filter(Boolean).join(" ");
}

function getBarColor(value) {
  if (value < 30) return "bg-emerald-500 shadow-emerald-500/40";
  if (value <= 70) return "bg-amber-500 shadow-amber-500/40";
  return "bg-red-500 shadow-red-500/40";
}

const Progress = forwardRef(
  ({ className, value = 0, showLabel = false, ...props }, ref) => {
    const clamped = Math.max(0, Math.min(100, value));

    return (
      <div className={cn("relative w-full", className)}>
        {showLabel && (
          <div className="mb-2 flex items-center justify-between text-xs text-zinc-500">
            <span>0%</span>
            <span>100%</span>
          </div>
        )}
        <div
          ref={ref}
          role="progressbar"
          aria-valuenow={clamped}
          aria-valuemin={0}
          aria-valuemax={100}
          className="relative h-3 w-full overflow-hidden rounded-full bg-zinc-800 border border-zinc-700/50"
          {...props}
        >
          <div
            className={cn(
              "h-full rounded-full transition-all duration-700 ease-out shadow-[0_0_12px]",
              getBarColor(clamped)
            )}
            style={{ width: `${clamped}%` }}
          />
        </div>
      </div>
    );
  }
);
Progress.displayName = "Progress";

export { Progress, getBarColor };
