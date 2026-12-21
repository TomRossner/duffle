import { CheckBox } from "@/components/checkbox";
import { CurrencyPicker } from "@/components/currency-picker";
import { CostAmountField, CurrencyRateFields } from "@/components/currency-rate-fields";
import { CURRENCIES } from "@/lib/constants";
import { cn } from "@/lib/utils";

export function Field({
  label,
  children,
  className,
}: {
  label: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <label className={cn("grid gap-1.5", className)}>
      <span className="text-sm leading-none font-medium text-foreground/85">{label}</span>
      {children}
    </label>
  );
}

export function FieldGroup({
  label,
  children,
  className,
}: {
  label: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("grid gap-1.5", className)}>
      <span className="text-sm leading-none font-medium text-foreground/85">{label}</span>
      {children}
    </div>
  );
}

export function Select({ className, children, ...props }: React.ComponentProps<"select">) {
  return (
    <select
      className={cn(
        "h-11 w-full rounded-xl border border-input bg-card px-3.5 text-base shadow-[inset_0_1px_2px_var(--shadow-color-1)] outline-none transition-[border-color,box-shadow] duration-200 hover:border-[color-mix(in_oklch,var(--primary),var(--input)_75%)] sm:h-10 sm:px-3 sm:text-sm focus-visible:border-primary focus-visible:ring-4 focus-visible:ring-primary/15 dark:bg-input/40",
        className,
      )}
      {...props}
    >
      {children}
    </select>
  );
}

export function CurrencySelect({
  name = "currency",
  defaultValue = "USD",
  withSymbols = false,
}: {
  name?: string;
  defaultValue?: string;
  withSymbols?: boolean;
}) {
  if (withSymbols) {
    return <CurrencyPicker name={name} defaultValue={defaultValue} />;
  }

  return (
    <Select name={name} defaultValue={defaultValue}>
      {CURRENCIES.map((currency) => (
        <option key={currency} value={currency}>
          {currency}
        </option>
      ))}
    </Select>
  );
}

export function CostFields({
  currency,
  baseCurrency,
  amount,
  withSymbols = false,
}: {
  /** The cost's currency when the form opens. */
  currency: string;
  /** The trip's currency. Defaults to `currency`. */
  baseCurrency?: string;
  amount?: string;
  withSymbols?: boolean;
}) {
  return (
    <div className="grid gap-3 sm:grid-cols-3">
      <CostAmountField amount={amount} />
      <CurrencyRateFields defaultValue={currency} baseCurrency={baseCurrency ?? currency} withSymbols={withSymbols} />
    </div>
  );
}

export function CheckList({
  name,
  options,
  defaultChecked = true,
  checkedIds,
}: {
  name: string;
  options: { id: string; label: React.ReactNode; color?: string }[];
  defaultChecked?: boolean;
  checkedIds?: string[];
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((option) => (
        <label
          key={option.id}
          className={cn(
            "flex items-center gap-2 rounded-full py-1.5 ps-1.5 pe-3 text-sm transition-[box-shadow,transform] has-checked:ring-2 has-checked:ring-current/25 active:scale-[0.97]",
            option.color ?? "tone-muted",
          )}
        >
          <CheckBox
            name={name}
            value={option.id}
            defaultChecked={checkedIds ? checkedIds.includes(option.id) : defaultChecked}
          />
          {typeof option.label === "string" ? (
            <bdi>{option.label}</bdi>
          ) : (
            // Not a <bdi>: Hebrew initials would turn the whole label around, moving the picture away from the tick.
            // A flex box, so a photo is centered by its height and not set on the text line.
            <span className="flex items-center">{option.label}</span>
          )}
        </label>
      ))}
    </div>
  );
}
