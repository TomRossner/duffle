import { cn } from "@/lib/utils";

/** The Duffle bag and wordmark. */
export function Wordmark({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex shrink-0 items-center gap-2", className)}>
      <img src="/duffle-bag.webp" alt="" className="h-8 w-auto -translate-y-px sm:h-9" />
      <span className="font-heading text-[1.35rem] font-semibold tracking-tight text-foreground">Duffle</span>
    </span>
  );
}
