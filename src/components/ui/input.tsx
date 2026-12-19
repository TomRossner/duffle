import * as React from "react"
import { cn } from "cn"

/** Free-text fields take their direction from the first letter typed, so Hebrew reads right to left. */
const AUTO_DIR_TYPES = new Set([undefined, "text", "search"])

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <input
      type={type}
      dir={AUTO_DIR_TYPES.has(type) ? "auto" : undefined}
      data-slot="input"
      className={cn(
        "h-11 w-full min-w-0 rounded-xl border border-input bg-card px-3.5 py-1 text-base shadow-[inset_0_1px_2px_var(--shadow-color-1)] sm:h-10 sm:px-3 transition-[border-color,box-shadow] duration-200 outline-none file:inline-flex file:h-6 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-muted-foreground/80 hover:border-[color-mix(in_oklch,var(--primary),var(--input)_75%)] focus-visible:border-primary focus-visible:ring-4 focus-visible:ring-primary/15 disabled:pointer-events-none disabled:cursor-not-allowed disabled:bg-muted disabled:opacity-60 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 md:text-sm dark:bg-input/40",
        className
      )}
      {...props}
    />
  )
}

export { Input }
