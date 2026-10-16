import { forwardRef } from "react";

function cn(...classes) {
  return classes.filter(Boolean).join(" ");
}

const variants = {
  default:
    "border-transparent bg-zinc-100 text-zinc-900 hover:bg-zinc-200",
  secondary:
    "border-transparent bg-zinc-800 text-zinc-300 hover:bg-zinc-700",
  destructive:
    "border-transparent bg-red-500/20 text-red-400 hover:bg-red-500/30",
  outline:
    "border-zinc-700 text-zinc-300",
  success:
    "border-transparent bg-emerald-500/20 text-emerald-400",
  warning:
    "border-transparent bg-amber-500/20 text-amber-400",
};

const Badge = forwardRef(
  ({ className, variant = "default", ...props }, ref) => (
    <div
      ref={ref}
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors",
        variants[variant],
        className
      )}
      {...props}
    />
  )
);
Badge.displayName = "Badge";

export { Badge };
