import { cn } from "@/lib/utils";

/** A labelled number: totals, balances, counts. */
export function StatTile({
  label,
  value,
  hint,
  icon,
  tone = "default",
  className,
}: {
  label: React.ReactNode;
  value: React.ReactNode;
  hint?: React.ReactNode;
  icon?: React.ReactNode;
  tone?: "default" | "good" | "bad";
  className?: string;
}) {
  return (
    <div className={cn("grid gap-1 rounded-2xl bg-card p-4 shadow-soft ring-1 ring-foreground/[0.05]", className)}>
      <p className="flex items-center gap-1.5 text-sm text-muted-foreground [&_svg]:size-4">
        {icon}
        {label}
      </p>
      <p
        className={cn(
          "font-heading text-2xl font-semibold tracking-tight tabular-nums",
          tone === "good" && "text-success",
          tone === "bad" && "text-destructive",
        )}
      >
        {value}
      </p>
      {hint ? <p className="text-xs text-muted-foreground">{hint}</p> : null}
    </div>
  );
}
