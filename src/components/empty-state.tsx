import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

/** What goes in an empty section, and the next step to fill it. */
export function EmptyState({
  icon: Icon,
  title,
  children,
  action,
  compact,
  className,
}: {
  icon: LucideIcon;
  title: string;
  children?: React.ReactNode;
  action?: React.ReactNode;
  compact?: boolean;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "relative flex animate-fade-up flex-col items-center gap-2 overflow-hidden rounded-3xl bg-card/70 px-5 text-center ring-1 ring-foreground/[0.05]",
        compact ? "py-7" : "py-12",
        className,
      )}
    >
      <div
        className="atmo-hero pointer-events-none absolute inset-x-0 top-0 h-28 opacity-70 [mask-image:linear-gradient(to_bottom,black,transparent)]"
        aria-hidden
      />
      <span className="relative mb-1 grid size-14 place-items-center rounded-2xl bg-card text-atmo-tint shadow-soft">
        <Icon className="size-6" aria-hidden />
      </span>
      <p className="relative font-heading text-lg font-semibold tracking-tight">{title}</p>
      {children ? (
        <div className="relative max-w-md text-sm text-pretty text-muted-foreground sm:text-base">{children}</div>
      ) : null}
      {action ? (
        <div className="relative mt-3 flex w-full flex-col justify-center gap-2 sm:w-auto sm:flex-row">{action}</div>
      ) : null}
    </div>
  );
}
