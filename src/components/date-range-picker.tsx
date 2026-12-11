"use client";

import { Popover } from "@base-ui/react/popover";
import { CalendarDays, ChevronLeft, ChevronRight } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { dirOf } from "@/i18n/config";
import { useLocale, useT } from "@/i18n/client";
import {
  dayOfWeek,
  formatDate,
  formatDateLong,
  formatDateRange,
  formatDateShort,
  formatMonthYear,
  monthNames,
  parseDate,
  weekdayNames,
} from "@/lib/dates";
import { cn } from "@/lib/utils";

const headerSelect =
  "h-8 min-w-0 cursor-pointer rounded-lg border-0 bg-transparent px-1.5 text-sm font-semibold outline-none hover:bg-secondary focus-visible:ring-2 focus-visible:ring-ring";

export type DateRange = { start: string; end: string };

/** "YYYY-MM-DD" moved by whole days. */
function addDays(key: string, days: number) {
  const date = parseDate(key)!;
  date.setUTCDate(date.getUTCDate() + days);
  return formatDate(date);
}

/** "YYYY-MM-DD" moved by whole months, keeping the day where the month allows it (31 Jan + 1 month = 28 Feb). */
function addMonths(key: string, months: number) {
  const date = parseDate(key)!;
  const target = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + months, 1));
  const lastDay = new Date(Date.UTC(target.getUTCFullYear(), target.getUTCMonth() + 1, 0)).getUTCDate();
  target.setUTCDate(Math.min(date.getUTCDate(), lastDay));
  return formatDate(target);
}

function todayKey() {
  const now = new Date();
  return formatDate(new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())));
}

function clamp(key: string, min?: string, max?: string) {
  if (min && key < min) return min;
  if (max && key > max) return max;
  return key;
}

/** The days of `key`'s month as calendar weeks, with null for the blanks before the 1st and after the last day. */
function monthWeeks(key: string, locale: ReturnType<typeof useLocale>) {
  const first = parseDate(`${key.slice(0, 7)}-01`)!;
  const daysInMonth = new Date(Date.UTC(first.getUTCFullYear(), first.getUTCMonth() + 1, 0)).getUTCDate();
  const cells: (string | null)[] = Array.from({ length: dayOfWeek(first, locale) }, () => null);
  for (let day = 1; day <= daysInMonth; day++) cells.push(`${key.slice(0, 8)}${String(day).padStart(2, "0")}`);
  while (cells.length % 7) cells.push(null);
  return Array.from({ length: cells.length / 7 }, (_, week) => cells.slice(week * 7, week * 7 + 7));
}

/**
 * One field that picks a period in a popup calendar: the first click sets the start, the second the end, and the days
 * between are highlighted. Picking only a start leaves a one-day field. With `single`, it picks one date instead.
 *
 * Submits hidden `startName` / `endName` inputs as "YYYY-MM-DD". A required range with no end submits the start as
 * the end too, so a one-day period saves. Works controlled (`value` + `onChange`) or uncontrolled (`defaultStart` /
 * `defaultEnd`).
 */
export function DateRangePicker({
  label,
  startName,
  endName,
  defaultStart = "",
  defaultEnd = "",
  value,
  onChange,
  required = false,
  single = false,
  min,
  max,
  openTo,
  className,
}: {
  /** Shown above the field; defaults to "Dates" ("Date" with `single`). */
  label?: string;
  startName?: string;
  endName?: string;
  defaultStart?: string;
  defaultEnd?: string;
  value?: DateRange;
  onChange?: (range: DateRange) => void;
  required?: boolean;
  single?: boolean;
  /** Earliest and latest days that can be picked, as "YYYY-MM-DD". */
  min?: string;
  max?: string;
  /** The day the calendar opens on while nothing is picked, like the trip's first day; today otherwise. */
  openTo?: string;
  className?: string;
}) {
  const t = useT("ui");
  const locale = useLocale();
  const rtl = dirOf(locale) === "rtl";
  const labelId = useId();
  const valueId = useId();
  const hintId = useId();

  const [own, setOwn] = useState<DateRange>(() => ({
    start: parseDate(defaultStart) ? defaultStart : "",
    end: !single && parseDate(defaultEnd) ? defaultEnd : "",
  }));
  const range = value ?? own;
  const { start } = range;
  const end = single ? "" : range.end;

  const [open, setOpen] = useState(false);
  // Between the two clicks of a range: the start is set and the next pick is the end.
  const [pickingEnd, setPickingEnd] = useState(false);
  const [focused, setFocused] = useState(() => clamp(start || openTo || todayKey(), min, max));
  const [hovered, setHovered] = useState<string | null>(null);
  const gridRef = useRef<HTMLTableElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const proxyRef = useRef<HTMLInputElement>(null);
  const popupRef = useRef<HTMLDivElement>(null);
  const moveFocus = useRef(false);

  const missing = required ? (single ? t("dateRange.requiredOne") : t("dateRange.required")) : "";
  useEffect(() => {
    proxyRef.current?.setCustomValidity(start ? "" : missing);
  }, [start, missing]);

  // On a short screen (a phone, or the keyboard still up) the calendar can open partly off screen: scroll the field
  // up so all of it shows. The popup follows the field as it scrolls.
  useEffect(() => {
    if (!open) return;
    let frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(() => {
        const popup = popupRef.current?.getBoundingClientRect();
        if (!popup) return;
        const viewport = window.visualViewport;
        const top = viewport?.offsetTop ?? 0;
        const bottom = top + (viewport?.height ?? window.innerHeight);
        if (popup.top >= top + 8 && popup.bottom <= bottom - 8) return;
        const smooth = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        triggerRef.current?.scrollIntoView({ block: "start", behavior: smooth ? "smooth" : "auto" });
      });
    });
    return () => cancelAnimationFrame(frame);
  }, [open]);

  // Keyboard moves put focus on the newly focused day once it has rendered (possibly in another month).
  useEffect(() => {
    if (!moveFocus.current) return;
    moveFocus.current = false;
    gridRef.current?.querySelector<HTMLButtonElement>(`[data-day="${focused}"]`)?.focus();
  }, [focused]);

  function commit(next: DateRange) {
    if (value === undefined) setOwn(next);
    onChange?.(next);
  }

  function openChange(next: boolean) {
    if (next) {
      setFocused(clamp(start || openTo || todayKey(), min, max));
      setPickingEnd(false);
      setHovered(null);
    }
    setOpen(next);
  }

  function pick(day: string) {
    if (single) {
      commit({ start: day, end: "" });
      setOpen(false);
      return;
    }
    if (pickingEnd && start && day >= start) {
      commit({ start, end: day });
      setPickingEnd(false);
      setOpen(false);
      return;
    }
    commit({ start: day, end: "" });
    setPickingEnd(true);
  }

  function onGridKeyDown(event: React.KeyboardEvent) {
    const forward = rtl ? -1 : 1;
    const moves: Record<string, () => string> = {
      ArrowRight: () => addDays(focused, forward),
      ArrowLeft: () => addDays(focused, -forward),
      ArrowDown: () => addDays(focused, 7),
      ArrowUp: () => addDays(focused, -7),
      Home: () => addDays(focused, -dayOfWeek(parseDate(focused)!, locale)),
      End: () => addDays(focused, 6 - dayOfWeek(parseDate(focused)!, locale)),
      PageUp: () => addMonths(focused, event.shiftKey ? -12 : -1),
      PageDown: () => addMonths(focused, event.shiftKey ? 12 : 1),
    };
    const move = moves[event.key];
    if (!move) return;
    event.preventDefault();
    moveFocus.current = true;
    const next = clamp(move(), min, max);
    setFocused(next);
    if (pickingEnd) setHovered(next);
  }

  // While choosing the end, the hovered or focused day previews the period.
  const previewEnd = pickingEnd && start && hovered && hovered > start ? hovered : null;
  const rangeEnd = end || previewEnd || start;

  const startDate = parseDate(start);
  const endDate = parseDate(end);
  const display = startDate
    ? endDate && end !== start
      ? formatDateRange(startDate, endDate, locale)
      : formatDateShort(startDate, locale)
    : single
      ? t("dateRange.placeholderOne")
      : t("dateRange.placeholder");

  const weeks = monthWeeks(focused, locale);
  const prevMonth = clamp(addMonths(focused, -1), min, max);
  const nextMonth = clamp(addMonths(focused, 1), min, max);
  const today = todayKey();
  const focusedYear = Number(focused.slice(0, 4));
  const firstYear = min ? Number(min.slice(0, 4)) : Math.min(focusedYear, Number(today.slice(0, 4))) - 20;
  const lastYear = max ? Number(max.slice(0, 4)) : Math.max(focusedYear, Number(today.slice(0, 4))) + 20;
  const years = Array.from({ length: lastYear - firstYear + 1 }, (_, index) => lastYear - index);

  /** Shows another month, keeping the focused day of the month where it fits. */
  function jumpTo(year: number, month: number) {
    const first = `${year}-${String(month + 1).padStart(2, "0")}-01`;
    setFocused(clamp(addDays(first, Math.min(Number(focused.slice(8)), 28) - 1), min, max));
  }

  const Previous = rtl ? ChevronRight : ChevronLeft;
  const Next = rtl ? ChevronLeft : ChevronRight;

  return (
    <div className={cn("relative grid gap-1.5", className)}>
      <span id={labelId} className="text-sm leading-none font-medium text-foreground/85">
        {label ?? (single ? t("dateRange.date") : t("dateRange.dates"))}
      </span>
      <Popover.Root open={open} onOpenChange={openChange}>
        <Popover.Trigger
          ref={triggerRef}
          type="button"
          aria-labelledby={`${labelId} ${valueId}`}
          className={cn(
            "flex h-11 w-full min-w-0 scroll-mt-24 items-center gap-2 rounded-xl border border-input bg-card px-3.5 text-start text-base shadow-[inset_0_1px_2px_var(--shadow-color-1)] outline-none transition-[border-color,box-shadow] duration-200 hover:border-[color-mix(in_oklch,var(--primary),var(--input)_75%)] focus-visible:border-primary focus-visible:ring-4 focus-visible:ring-primary/15 sm:h-10 sm:px-3 md:text-sm dark:bg-input/40",
            "data-[popup-open]:border-primary data-[popup-open]:ring-4 data-[popup-open]:ring-primary/15",
          )}
        >
          <CalendarDays className="size-4 shrink-0 text-muted-foreground" aria-hidden />
          <span id={valueId} className={cn("min-w-0 truncate", !startDate && "text-muted-foreground/80")}>
            {display}
          </span>
        </Popover.Trigger>
        <Popover.Portal>
          <Popover.Positioner className="z-50 outline-none" side="bottom" align="start" sideOffset={6} collisionPadding={12}>
            <Popover.Popup
              ref={popupRef}
              initialFocus={() => gridRef.current?.querySelector<HTMLButtonElement>('button[tabindex="0"]') ?? true}
              aria-labelledby={labelId}
              className="w-[min(20rem,calc(100vw-1.5rem))] origin-[var(--transform-origin)] rounded-2xl bg-popover p-3 text-popover-foreground shadow-lift ring-1 ring-foreground/[0.06] outline-none transition-[opacity,transform] duration-150 data-[ending-style]:scale-95 data-[ending-style]:opacity-0 data-[starting-style]:scale-95 data-[starting-style]:opacity-0"
            >
              <div className="mb-2 flex items-center justify-between gap-2">
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  aria-label={t("dateRange.previousMonth")}
                  disabled={prevMonth.slice(0, 7) === focused.slice(0, 7)}
                  onClick={() => setFocused(prevMonth)}
                >
                  <Previous />
                </Button>
                {/* Month and year menus jump far, like back to a birth year or ahead to a passport's expiry. */}
                <div className="flex min-w-0 items-center gap-1">
                  <select
                    aria-label={t("dateRange.month")}
                    className={headerSelect}
                    value={Number(focused.slice(5, 7)) - 1}
                    onChange={(event) => jumpTo(Number(focused.slice(0, 4)), Number(event.target.value))}
                  >
                    {monthNames(locale).map((name, month) => {
                      const key = `${focused.slice(0, 4)}-${String(month + 1).padStart(2, "0")}`;
                      const outside = Boolean((min && key < min.slice(0, 7)) || (max && key > max.slice(0, 7)));
                      return (
                        <option key={name} value={month} disabled={outside}>
                          {name}
                        </option>
                      );
                    })}
                  </select>
                  <select
                    aria-label={t("dateRange.year")}
                    className={headerSelect}
                    value={Number(focused.slice(0, 4))}
                    onChange={(event) => jumpTo(Number(event.target.value), Number(focused.slice(5, 7)) - 1)}
                  >
                    {years.map((year) => (
                      <option key={year} value={year}>
                        {year}
                      </option>
                    ))}
                  </select>
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  aria-label={t("dateRange.nextMonth")}
                  disabled={nextMonth.slice(0, 7) === focused.slice(0, 7)}
                  onClick={() => setFocused(nextMonth)}
                >
                  <Next />
                </Button>
              </div>

              <table
                ref={gridRef}
                role="grid"
                aria-label={formatMonthYear(parseDate(focused)!, locale)}
                aria-describedby={single ? undefined : hintId}
                className="w-full border-collapse"
                onKeyDown={onGridKeyDown}
                onMouseLeave={() => setHovered(null)}
              >
                <thead>
                  <tr>
                    {weekdayNames(locale).map((name) => (
                      <th key={name} scope="col" className="pb-1 text-center text-xs font-medium text-muted-foreground">
                        {name}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {weeks.map((week, index) => (
                    <tr key={index}>
                      {week.map((day, column) => {
                        if (!day) return <td key={`blank-${column}`} />;
                        const disabled = Boolean((min && day < min) || (max && day > max));
                        const spans = Boolean(start) && rangeEnd > start;
                        const isStart = day === start;
                        const isEnd = spans && day === rangeEnd;
                        const inside = spans && day > start && day < rangeEnd;
                        const endpoint = isStart || (isEnd && !previewEnd);
                        const selected = Boolean(start) && day >= start && day <= (end || start);
                        return (
                          <td key={day} role="gridcell" aria-selected={selected} className="relative p-0 py-0.5">
                            {/* The band behind the days of the period; logical sides keep it right in RTL. */}
                            {spans && (inside || isEnd || (isStart && spans)) ? (
                              <span
                                aria-hidden
                                className={cn(
                                  "absolute inset-y-0.5",
                                  previewEnd ? "bg-primary/8" : "bg-primary/12",
                                  inside && "inset-x-0",
                                  isStart && "start-1/2 end-0",
                                  isEnd && "start-0 end-1/2",
                                )}
                              />
                            ) : null}
                            <button
                              type="button"
                              data-day={day}
                              tabIndex={day === focused ? 0 : -1}
                              disabled={disabled}
                              aria-label={formatDateLong(parseDate(day)!, locale)}
                              aria-current={day === today ? "date" : undefined}
                              onClick={() => pick(day)}
                              onMouseEnter={() => setHovered(day)}
                              onFocus={() => {
                                setFocused(day);
                                if (pickingEnd) setHovered(day);
                              }}
                              className={cn(
                                "relative mx-auto grid size-9 place-items-center rounded-full text-sm tabular-nums outline-none transition-colors",
                                "focus-visible:z-10 focus-visible:ring-2 focus-visible:ring-ring",
                                "disabled:cursor-not-allowed disabled:text-muted-foreground/40",
                                endpoint
                                  ? "bg-primary font-semibold text-primary-foreground"
                                  : isEnd
                                    ? "ring-1 ring-primary/50"
                                    : !disabled && "hover:bg-secondary",
                                day === today && !endpoint && "font-semibold text-primary",
                              )}
                            >
                              {Number(day.slice(8))}
                            </button>
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>

              <div className="mt-2 flex min-h-8 items-center justify-between gap-2">
                <p id={hintId} className="text-xs text-muted-foreground" aria-live="polite">
                  {single ? null : pickingEnd ? t("dateRange.pickEnd") : t("dateRange.pickStart")}
                </p>
                {!required && start ? (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      commit({ start: "", end: "" });
                      setPickingEnd(false);
                      setOpen(false);
                    }}
                  >
                    {t("dateRange.clear")}
                  </Button>
                ) : null}
              </div>
            </Popover.Popup>
          </Popover.Positioner>
        </Popover.Portal>
      </Popover.Root>

      {/* Carries the "required" message for the browser's form check; focus goes on to the visible field. */}
      {required ? (
        <input
          ref={proxyRef}
          tabIndex={-1}
          aria-hidden
          value={start}
          onChange={() => {}}
          onFocus={() => triggerRef.current?.focus()}
          className="pointer-events-none absolute inset-x-0 bottom-0 h-px opacity-0"
        />
      ) : null}
      {startName ? <input type="hidden" name={startName} value={start} /> : null}
      {endName && !single ? <input type="hidden" name={endName} value={end || (required ? start : "")} /> : null}
    </div>
  );
}
