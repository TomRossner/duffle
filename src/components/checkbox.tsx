import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

export function CheckBox({ className, ...props }: React.ComponentProps<"input">) {
  return (
    // className places the whole box (circle and tick together), so the tick stays centered in the circle.
    <span className={cn("relative inline-flex size-5 shrink-0", className)}>
      <input
        type="checkbox"
        className={cn(
          "peer size-5 cursor-pointer appearance-none rounded-full border-[1.5px] border-[color-mix(in_oklch,var(--foreground),transparent_70%)] bg-card transition-[background-color,border-color,transform] duration-200 active:scale-90",
          "checked:border-primary checked:bg-primary",
          "focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/20",
        )}
        {...props}
      />
      <Check className="pointer-events-none absolute inset-0 m-auto size-3 scale-50 text-primary-foreground! opacity-0 transition-[opacity,transform] duration-300 ease-[var(--ease-spring)] peer-checked:scale-100 peer-checked:opacity-100" />
    </span>
  );
}
