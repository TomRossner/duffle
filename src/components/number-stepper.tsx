"use client";

import { NumberField } from "@base-ui/react/number-field";
import { Minus, Plus } from "lucide-react";
import { useId } from "react";
import { useT } from "@/i18n/client";
import { cn } from "@/lib/utils";

const stepButton =
  "grid size-11 shrink-0 cursor-pointer place-items-center text-muted-foreground transition-colors duration-150 outline-none select-none hover:bg-secondary/70 hover:text-foreground focus-visible:bg-secondary focus-visible:text-foreground active:scale-95 disabled:cursor-default disabled:opacity-35 disabled:hover:bg-transparent sm:size-10";

/**
 * A number with − and + buttons on either side, instead of the browser's small arrows. Typing works
 * too, and so do the arrow keys. The label sits above it as a caption (not a <label> around it), so
 * tapping the caption can't press a button.
 */
export function NumberStepper({
  label,
  name,
  value,
  defaultValue,
  onValueChange,
  min,
  max,
  step = 1,
  required,
  disabled,
  placeholder,
  className,
}: {
  label: string;
  name: string;
  value?: number | null;
  defaultValue?: number;
  onValueChange?: (value: number | null) => void;
  min?: number;
  max?: number;
  step?: number;
  required?: boolean;
  disabled?: boolean;
  placeholder?: string;
  className?: string;
}) {
  const t = useT("ui");
  const labelId = useId();
  return (
    <div className={cn("grid min-w-0 gap-1.5", className)}>
      <span id={labelId} className="text-sm leading-none font-medium text-foreground/85">
        {label}
      </span>
      <NumberField.Root
        name={name}
        value={value}
        defaultValue={defaultValue}
        onValueChange={onValueChange ? (next) => onValueChange(next) : undefined}
        min={min}
        max={max}
        step={step}
        required={required}
        disabled={disabled}
      >
        <NumberField.Group className="flex h-11 items-stretch overflow-hidden rounded-xl border border-input bg-card shadow-[inset_0_1px_2px_var(--shadow-color-1)] transition-[border-color,box-shadow] duration-200 focus-within:border-primary focus-within:ring-4 focus-within:ring-primary/15 hover:border-[color-mix(in_oklch,var(--primary),var(--input)_75%)] data-disabled:opacity-60 sm:h-10 dark:bg-input/40">
          <NumberField.Decrement aria-label={t("decrease")} className={cn(stepButton, "border-e border-input/70")}>
            <Minus className="size-4" />
          </NumberField.Decrement>
          <NumberField.Input
            aria-labelledby={labelId}
            placeholder={placeholder}
            size={1}
            className="w-0 min-w-0 flex-1 bg-transparent px-1 text-center text-base tabular-nums outline-none placeholder:text-muted-foreground/80 md:text-sm"
          />
          <NumberField.Increment aria-label={t("increase")} className={cn(stepButton, "border-s border-input/70")}>
            <Plus className="size-4" />
          </NumberField.Increment>
        </NumberField.Group>
      </NumberField.Root>
    </div>
  );
}
