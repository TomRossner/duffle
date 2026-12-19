import * as React from "react"
import { cn } from "cn"

function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      dir="auto"
      data-slot="textarea"
      className={cn(
        "flex field-sizing-content min-h-20 w-full rounded-xl border border-input bg-card px-3.5 py-2.5 text-base shadow-[inset_0_1px_2px_var(--shadow-color-1)] transition-[border-color,box-shadow] duration-200 outline-none placeholder:text-muted-foreground/80 hover:border-[color-mix(in_oklch,var(--primary),var(--input)_75%)] focus-visible:border-primary focus-visible:ring-4 focus-visible:ring-primary/15 disabled:cursor-not-allowed disabled:bg-muted disabled:opacity-60 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 md:text-sm dark:bg-input/40",
        className
      )}
      {...props}
    />
  )
}

export { Textarea }
