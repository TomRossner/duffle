"use client";

import { Menu } from "@base-ui/react/menu";
import { EllipsisVertical, FileSpreadsheet, Pencil, Plus, Sheet, Trash2 } from "lucide-react";
import { useMemo, useRef, useState, useSyncExternalStore } from "react";
import { ActionForm } from "@/components/action-form";
import { CheckBox } from "@/components/checkbox";
import { DeleteDialog } from "@/components/delete-dialog";
import { FormDialog } from "@/components/form-dialog";
import { CurrencySelect, Field, Select } from "@/components/fields";
import { DateRangePicker } from "@/components/date-range-picker";
import { MemberTag } from "@/components/member-tag";
import { Button, buttonVariants } from "@/components/ui/button";
import { EmptyState } from "@/components/empty-state";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { SplitTypeIcon, SplitTypePicker } from "@/components/split-type";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  addBudgetRow,
  createBudgetTable,
  deleteBudgetRow,
  deleteBudgetTable,
  importBudgetWorkbook,
  updateBudgetRow,
  updateBudgetTable,
} from "@/lib/actions/budget-sheets";
import { useLocale, useT } from "@/i18n/client";
import { INTL_LOCALES, type Locale } from "@/i18n/config";
import { isolateName } from "@/lib/bidi";
import { effectiveSplit, isEveryoneEvenly, splitRow, type BudgetSplit } from "@/lib/budget-split";
import { formatDateRange } from "@/lib/dates";
import { cn, formatMoney, roundMoney } from "@/lib/utils";

type Person = { id: string; name: string; imageKey?: string | null };

type BudgetRowView = {
  id: string;
  label: string;
  amount: number;
  note: string | null;
  startDate: string | null;
  endDate: string | null;
  originalAmount: number | null;
  originalCurrency: string | null;
  paidBy: Person | null;
  /** Null follows the table's split. */
  split: BudgetSplit | null;
};

type BudgetTableView = {
  id: string;
  title: string;
  currency: string;
  split: BudgetSplit;
  rows: BudgetRowView[];
};

/** What one traveler's part of the counted rows comes to. */
type TravelerTotals = { totals: Map<string, number>; problems: number };

/** Each traveler's part of the rows, in the table's currency. Rows whose split no longer works are counted in `problems` instead. */
function travelerTotals(rows: BudgetRowView[], tableSplit: BudgetSplit, memberIds: string[]): TravelerTotals {
  const totals = new Map<string, number>(memberIds.map((id) => [id, 0]));
  let problems = 0;
  for (const row of rows) {
    const parts = splitRow(row.amount, row.originalAmount ?? row.amount, effectiveSplit(row.split, tableSplit), memberIds);
    if ("problem" in parts) {
      problems += 1;
      continue;
    }
    for (const share of parts.shares) totals.set(share.userId, roundMoney((totals.get(share.userId) ?? 0) + share.amount));
  }
  return { totals, problems };
}

/** A short line saying who shares a cost: "Everyone, evenly", "For Dana and Tom", "Dana 60% · Tom 40%". */
function useDescribeSplit() {
  const t = useT("money");
  const locale = useLocale();
  return (split: BudgetSplit, members: Person[], currency: string) => {
    if (isEveryoneEvenly(split)) return t("sheets.everyoneEvenly");
    const named = split.shares.flatMap((share) => {
      const member = members.find((item) => item.id === share.userId);
      return member ? [{ ...share, name: member.name }] : [];
    });
    if (split.type === "EQUAL") {
      return t("sheets.sharedBy", {
        names: new Intl.ListFormat(INTL_LOCALES[locale], { style: "long", type: "conjunction" }).format(named.map((share) => share.name)),
      });
    }
    return named
      .map((share) =>
        split.type === "PERCENT"
          ? `${share.name} ${share.percent ?? 0}%`
          : `${share.name} ${formatMoney(share.amount ?? 0, currency, locale)}`,
      )
      .join(" · ");
  };
}

const menuItemClass =
  "menu-item w-full text-start";

function rowWhen(row: BudgetRowView, locale: Locale) {
  if (!row.startDate) return null;
  const start = new Date(`${row.startDate}T00:00:00.000Z`);
  const end = row.endDate ? new Date(`${row.endDate}T00:00:00.000Z`) : start;
  return formatDateRange(start, end, locale);
}

function ActionMenu({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <Menu.Root>
      <Menu.Trigger className={buttonVariants({ variant: "ghost", size: "icon-sm" })} aria-label={label}>
        <EllipsisVertical />
      </Menu.Trigger>
      <Menu.Portal>
        <Menu.Positioner className="z-50 outline-none" sideOffset={4} align="end">
          <Menu.Popup className="menu-popup min-w-48 sm:min-w-36">
            {children}
          </Menu.Popup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.Root>
  );
}

function ImportExcelButton({ tripId }: { tripId: string }) {
  const t = useT("money");
  const inputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  return (
    <div className="grid gap-1">
      <Button
        type="button"
        variant="outline"
        className="w-full sm:w-fit"
        disabled={pending}
        onClick={() => inputRef.current?.click()}
      >
        <FileSpreadsheet />
        {pending ? t("sheets.reading") : t("sheets.import")}
      </Button>
      <input
        ref={inputRef}
        type="file"
        accept=".xlsx,.xls,application/vnd.ms-excel,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
        className="hidden"
        onChange={(event) => {
          const file = event.currentTarget.files?.[0];
          event.currentTarget.value = "";
          if (!file) return;
          const body = new FormData();
          body.set("file", file);
          setPending(true);
          setError(null);
          setDone(null);
          importBudgetWorkbook(tripId, null, body)
            .then((result) => {
              if ("error" in result && result.error) setError(result.error);
              else if ("count" in result && result.count) {
                setDone(t("sheets.imported", { count: result.count, file: file.name }));
              }
            })
            .catch(() => setError(t("sheets.importFailed")))
            .finally(() => setPending(false));
        }}
      />
      {error ? <p className="text-sm text-destructive">{error}</p> : null}
      {done ? <p className="text-sm text-muted-foreground">{done}</p> : null}
    </div>
  );
}

/**
 * Who shares a cost and how, sent as `splitType`, a `participant` per traveler,
 * and `shareAmount:<id>` or `sharePercent:<id>`. A table offers Equal and Percent; a row can also use Exact.
 */
function SplitFields({ members, allowExact, defaultSplit }: { members: Person[]; allowExact: boolean; defaultSplit: BudgetSplit | null }) {
  const t = useT("money");
  const [type, setType] = useState<string>(defaultSplit?.type ?? "EQUAL");
  const named = defaultSplit != null && defaultSplit.shares.length > 0;
  const [selected, setSelected] = useState<string[]>(() =>
    named ? defaultSplit.shares.map((share) => share.userId) : members.map((member) => member.id),
  );
  const stored = (id: string) => defaultSplit?.shares.find((share) => share.userId === id);
  const toggle = (id: string) =>
    setSelected((current) => (current.includes(id) ? current.filter((item) => item !== id) : [...current, id]));

  return (
    <div className="grid gap-2">
      <SplitTypePicker name="splitType" value={type} onValueChange={setType} types={allowExact ? undefined : ["EQUAL", "PERCENT"]} />
      {members.map((member) => (
        <label key={member.id} className="flex flex-wrap items-center gap-2 text-sm">
          <span className="inline-flex items-center gap-2 rounded-full bg-muted py-1 pe-3 ps-1.5">
            <CheckBox name="participant" value={member.id} checked={selected.includes(member.id)} onChange={() => toggle(member.id)} />
            <MemberTag userId={member.id} name={member.name} imageKey={member.imageKey} />
          </span>
          {type === "EXACT" && selected.includes(member.id) ? (
            <Input
              name={`shareAmount:${member.id}`}
              type="number"
              min="0"
              step="0.01"
              placeholder={t("form.amount")}
              className="max-w-32"
              defaultValue={stored(member.id)?.amount ?? undefined}
            />
          ) : null}
          {type === "PERCENT" && selected.includes(member.id) ? (
            <Input
              name={`sharePercent:${member.id}`}
              type="number"
              min="0"
              max="100"
              step="0.01"
              placeholder="%"
              className="max-w-24"
              defaultValue={stored(member.id)?.percent ?? undefined}
            />
          ) : null}
        </label>
      ))}
    </div>
  );
}

function RowFields({
  row,
  members,
  currency,
  tableSplit,
}: {
  row?: BudgetRowView;
  members: Person[];
  /** The table's currency: rows in another one are converted into it. */
  currency: string;
  tableSplit: BudgetSplit;
}) {
  const t = useT("money");
  const describeSplit = useDescribeSplit();
  const [custom, setCustom] = useState(row?.split != null);
  return (
    <>
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label={t("sheets.name")}>
          <Input name="label" required defaultValue={row?.label} />
        </Field>
        <Field label={t("form.paidBy")}>
          <Select name="paidById" defaultValue={row?.paidBy?.id ?? ""}>
            <option value="">—</option>
            {members.map((member) => (
              <option key={member.id} value={member.id}>
                {isolateName(member.name)}
              </option>
            ))}
          </Select>
        </Field>
        <Field label={t("form.amount")}>
          <Input name="amount" type="number" min="0.01" step="0.01" required defaultValue={row?.originalAmount ?? row?.amount} />
        </Field>
        <Field label={t("sheets.currency")}>
          <CurrencySelect name="currency" defaultValue={row?.originalCurrency ?? currency} withSymbols />
        </Field>
        <p className="-mt-1 text-xs text-muted-foreground sm:col-span-2">{t("sheets.convertHint", { currency })}</p>
        <Field label={t("form.notes")} className="sm:col-span-2">
          <Textarea name="note" defaultValue={row?.note ?? ""} rows={2} />
        </Field>
        <DateRangePicker
          startName="startDate"
          endName="endDate"
          defaultStart={row?.startDate ?? ""}
          defaultEnd={row?.endDate ?? ""}
          className="sm:col-span-2"
        />
      </div>
      {members.length > 1 ? (
        <fieldset className="grid gap-2">
          <legend className="text-sm font-medium">{t("sheets.splitLabel")}</legend>
          <label className="flex items-center gap-2 text-sm">
            <CheckBox name="customSplit" checked={custom} onChange={(event) => setCustom(event.currentTarget.checked)} />
            {t("sheets.customSplit")}
          </label>
          {custom ? (
            <>
              <p className="text-xs text-muted-foreground">{t("sheets.exactHint")}</p>
              <SplitFields members={members} allowExact defaultSplit={row?.split ?? tableSplit} />
            </>
          ) : (
            <p className="text-xs text-muted-foreground">
              {t("sheets.followsTable", { split: describeSplit(tableSplit, members, currency) })}
            </p>
          )}
        </fieldset>
      ) : null}
    </>
  );
}

/** How a table's rows are shared, unless a row has its own split. Hidden on a trip with one traveler. */
function TableSplitField({ members, split }: { members: Person[]; split: BudgetSplit | null }) {
  const t = useT("money");
  if (members.length < 2) return null;
  return (
    <fieldset className="grid gap-2">
      <legend className="text-sm font-medium">{t("sheets.splitLabel")}</legend>
      <p className="text-xs text-muted-foreground">{t("sheets.splitTableHint")}</p>
      <SplitFields members={members} allowExact={false} defaultSplit={split} />
    </fieldset>
  );
}

/** Each traveler's part of the counted rows, under a table's total. */
function TravelerLine({ totals, members, currency }: { totals: TravelerTotals; members: Person[]; currency: string }) {
  const t = useT("money");
  const locale = useLocale();
  return (
    <div className="grid gap-1.5 text-xs text-muted-foreground">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
        {members.map((member) => (
          <span key={member.id} className="inline-flex items-center gap-1.5">
            <MemberTag userId={member.id} name={member.name} imageKey={member.imageKey} />
            <span className="font-medium text-foreground">{formatMoney(totals.totals.get(member.id) ?? 0, currency, locale)}</span>
          </span>
        ))}
      </div>
      {totals.problems > 0 ? <p className="text-destructive">{t("sheets.splitProblems", { count: totals.problems })}</p> : null}
    </div>
  );
}

/** What each traveler's budget comes to across every table, in the trip's currency. */
function TravelerBudgets({
  tables,
  excluded,
  members,
  currency,
  rates,
}: {
  tables: BudgetTableView[];
  excluded: ReadonlySet<string>;
  members: Person[];
  currency: string;
  rates: Record<string, number | null>;
}) {
  const t = useT("money");
  const locale = useLocale();
  const memberIds = members.map((member) => member.id);
  const missing = new Set<string>();
  const perTable = tables.flatMap((table) => {
    const rate = table.currency === currency ? 1 : rates[table.currency];
    if (rate == null) {
      missing.add(table.currency);
      return [];
    }
    const counted = travelerTotals(table.rows.filter((row) => !excluded.has(row.id)), table.split, memberIds);
    return [{ table, rate, totals: counted.totals, problems: counted.problems }];
  });
  const problems = perTable.reduce((sum, item) => sum + item.problems, 0);

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t("sheets.budgetHeading")}</CardTitle>
        <CardDescription>{t("sheets.budgetHint", { currency })}</CardDescription>
      </CardHeader>
      <CardContent className="grid gap-3">
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {members.map((member) => {
            const parts = perTable
              .map(({ table, rate, totals }) => ({ table, amount: roundMoney((totals.get(member.id) ?? 0) * rate) }))
              .filter((part) => part.amount > 0);
            const total = roundMoney(parts.reduce((sum, part) => sum + part.amount, 0));
            return (
              <li key={member.id} className="grid gap-1 rounded-lg border p-3">
                <div className="flex items-center justify-between gap-2">
                  <MemberTag userId={member.id} name={member.name} imageKey={member.imageKey} className="font-medium" />
                  <span className="font-heading text-lg font-semibold">{formatMoney(total, currency, locale)}</span>
                </div>
                {parts.length > 0 ? (
                  <ul className="grid gap-0.5 text-xs text-muted-foreground">
                    {parts.map((part) => (
                      <li key={part.table.id} className="flex justify-between gap-2">
                        <span className="truncate"><bdi>{part.table.title}</bdi></span>
                        <span>{formatMoney(part.amount, currency, locale)}</span>
                      </li>
                    ))}
                  </ul>
                ) : null}
              </li>
            );
          })}
        </ul>
        {problems > 0 ? <p className="text-xs text-destructive">{t("sheets.splitProblems", { count: problems })}</p> : null}
        {missing.size > 0 ? (
          <p className="text-xs text-muted-foreground">{t("sheets.noRate", { currencies: [...missing].join(", ") })}</p>
        ) : null}
      </CardContent>
    </Card>
  );
}

const excludedKey = (tripId: string) => `money-excluded-rows:${tripId}`;
const EXCLUDED_EVENT = "money-excluded-rows-change";

function subscribeExcluded(onChange: () => void) {
  window.addEventListener("storage", onChange); // other tabs
  window.addEventListener(EXCLUDED_EVENT, onChange); // this tab
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(EXCLUDED_EVENT, onChange);
  };
}

function readExcluded(tripId: string): string | null {
  try {
    return localStorage.getItem(excludedKey(tripId));
  } catch {
    return null;
  }
}

function writeExcluded(tripId: string, ids: string[]) {
  try {
    if (ids.length === 0) localStorage.removeItem(excludedKey(tripId));
    else localStorage.setItem(excludedKey(tripId), JSON.stringify(ids));
  } catch {}
  window.dispatchEvent(new Event(EXCLUDED_EVENT));
}

function parseExcluded(raw: string | null): ReadonlySet<string> {
  if (!raw) return new Set();
  try {
    const saved: unknown = JSON.parse(raw);
    return new Set(Array.isArray(saved) ? saved.filter((id): id is string => typeof id === "string") : []);
  } catch {
    return new Set();
  }
}

export function BudgetSheets({
  tripId,
  currency,
  members,
  tables,
  rates,
}: {
  tripId: string;
  currency: string;
  members: Person[];
  tables: BudgetTableView[];
  /** What one unit of each table currency is worth in the trip's currency; null when no rate could be found. */
  rates: Record<string, number | null>;
}) {
  const t = useT("money");
  const describeSplit = useDescribeSplit();
  const memberIds = members.map((member) => member.id);
  const shared = members.length > 1;
  const tCommon = useT("common");
  const locale = useLocale();
  const [editingTable, setEditingTable] = useState<string | null>(null);
  const [editingRow, setEditingRow] = useState<string | null>(null);
  const [pendingDelete, setPendingDelete] = useState<null | { message: string; run: () => void }>(null);
  // Rows left out of the totals. Tracking the excluded ones keeps new rows counted by default.
  // Kept per trip in localStorage so the choice survives a reload.
  const savedExcluded = useSyncExternalStore(
    subscribeExcluded,
    () => readExcluded(tripId),
    () => null, // the server has no localStorage: render everything counted, then fill in after hydration
  );
  const excluded = useMemo<ReadonlySet<string>>(() => parseExcluded(savedExcluded), [savedExcluded]);
  const setIncluded = (ids: string[], included: boolean) => {
    const next = new Set(excluded);
    for (const id of ids) {
      if (included) next.delete(id);
      else next.add(id);
    }
    // Drop ids of rows that no longer exist so the stored list doesn't grow forever.
    const live = new Set(tables.flatMap((table) => table.rows.map((row) => row.id)));
    writeExcluded(tripId, [...next].filter((id) => live.has(id)));
  };

  return (
    <section className="grid gap-4">
      <div>
        <h3 className="font-heading text-lg font-semibold tracking-tight">{t("sheets.heading")}</h3>
        <p className="text-sm text-muted-foreground">{t("sheets.hint")}</p>
      </div>
      <div className="grid grid-cols-2 items-start gap-2 sm:flex sm:flex-wrap">
        <FormDialog
          title={t("sheets.addTableTitle")}
          description={t("sheets.addTableDescription")}
          icon={<Sheet />}
          triggerIcon={<Plus />}
          triggerVariant="cta"
          triggerClassName="w-full sm:w-fit"
        >
          <ActionForm action={createBudgetTable.bind(null, tripId)} submitLabel={t("sheets.addTable")}>
            <Field label={t("sheets.name")}>
              <Input name="title" placeholder={t("sheets.namePlaceholder")} />
            </Field>
            <Field label={t("sheets.currency")}>
              <CurrencySelect name="currency" defaultValue={currency} withSymbols />
            </Field>
            <TableSplitField members={members} split={null} />
          </ActionForm>
        </FormDialog>
        <ImportExcelButton tripId={tripId} />
      </div>
      {tables.length === 0 ? (
        <EmptyState icon={Sheet} title={t("sheets.emptyTitle")} compact>
          {t("sheets.emptyBody")}
        </EmptyState>
      ) : (
        <>
        {shared && tables.some((table) => table.rows.length > 0) ? (
          <TravelerBudgets tables={tables} excluded={excluded} members={members} currency={currency} rates={rates} />
        ) : null}
        <div className="grid gap-4 lg:grid-cols-2">
          {tables.map((table) => {
            const selected = table.rows.filter((row) => !excluded.has(row.id));
            const total = selected.reduce((sum, row) => sum + row.amount, 0);
            const allSelected = selected.length === table.rows.length;
            return (
              <Card key={table.id}>
                <CardHeader>
                  <CardTitle><bdi>{table.title}</bdi></CardTitle>
                  {shared && !isEveryoneEvenly(table.split) ? (
                    <CardDescription className="flex items-center gap-1.5">
                      <SplitTypeIcon splitType={table.split.type} />
                      {describeSplit(table.split, members, table.currency)}
                    </CardDescription>
                  ) : null}
                  <CardAction>
                    <ActionMenu label={tCommon("actionsFor", { name: table.title })}>
                      <Menu.Item className={menuItemClass} onClick={() => setEditingTable(table.id)}>
                        <Pencil className="size-3.5" />
                        {tCommon("edit")}
                      </Menu.Item>
                      <Menu.Item
                        className={`${menuItemClass} text-destructive`}
                        onClick={() =>
                          setPendingDelete({
                            message: t("editor.confirmDelete", { title: table.title }),
                            run: () => void deleteBudgetTable(tripId, table.id),
                          })
                        }
                      >
                        <Trash2 className="size-3.5" />
                        {tCommon("delete")}
                      </Menu.Item>
                    </ActionMenu>
                  </CardAction>
                </CardHeader>
                <CardContent className="grid gap-3">
                  <FormDialog
                    title={t("sheets.editTitle", { name: table.title })}
                    open={editingTable === table.id}
                    onOpenChange={(open) => setEditingTable(open ? table.id : null)}
                  >
                    <ActionForm action={updateBudgetTable.bind(null, tripId, table.id)} submitLabel={tCommon("save")}>
                      <Field label={t("sheets.name")}>
                        <Input name="title" defaultValue={table.title} />
                      </Field>
                      <Field label={t("sheets.currency")}>
                        <CurrencySelect name="currency" defaultValue={table.currency} withSymbols />
                      </Field>
                      <TableSplitField members={members} split={table.split} />
                    </ActionForm>
                  </FormDialog>
                  {table.rows.length === 0 ? <p className="text-sm text-muted-foreground">{t("sheets.noRows")}</p> : null}
                  <ul className="grid">
                    {table.rows.map((row) => (
                      <li key={row.id} className="grid gap-2 border-t py-2 first:border-t-0">
                        <FormDialog
                          title={t("sheets.editTitle", { name: row.label })}
                          open={editingRow === row.id}
                          onOpenChange={(open) => setEditingRow(open ? row.id : null)}
                        >
                          <ActionForm action={updateBudgetRow.bind(null, tripId, row.id)} submitLabel={tCommon("save")}>
                            <RowFields row={row} members={members} currency={table.currency} tableSplit={table.split} />
                          </ActionForm>
                        </FormDialog>
                          <div className="flex items-start gap-3">
                            {/* The margin sits on a wrapper: on the input itself it would shift the box off its checkmark. */}
                            <span className="mt-0.5 flex">
                              <CheckBox
                                checked={!excluded.has(row.id)}
                                onChange={(event) => setIncluded([row.id], event.currentTarget.checked)}
                                aria-label={t("sheets.countRow", { name: row.label })}
                              />
                            </span>
                            <div className={cn("min-w-0 flex-1", excluded.has(row.id) && "opacity-50")}>
                              <p className="font-medium"><bdi>{row.label}</bdi></p>
                              {rowWhen(row, locale) ? <p className="text-xs text-muted-foreground">{rowWhen(row, locale)}</p> : null}
                              {row.paidBy ? (
                                <p className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground">
                                  {t("form.paidBy")}
                                  <MemberTag userId={row.paidBy.id} name={row.paidBy.name} imageKey={row.paidBy.imageKey} />
                                </p>
                              ) : null}
                              {shared && row.split ? (
                                <p className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground">
                                  <SplitTypeIcon splitType={row.split.type} />
                                  {describeSplit(row.split, members, row.originalCurrency ?? table.currency)}
                                </p>
                              ) : null}
                              {row.note ? <p className="text-xs text-muted-foreground"><bdi>{row.note}</bdi></p> : null}
                            </div>
                            <div className="flex shrink-0 items-center gap-1">
                              <span className="grid justify-items-end">
                                <span className={cn("text-sm", excluded.has(row.id) && "text-muted-foreground line-through")}>
                                  {formatMoney(row.amount, table.currency, locale)}
                                </span>
                                {row.originalCurrency && row.originalAmount != null ? (
                                  <span className="text-xs text-muted-foreground">{formatMoney(row.originalAmount, row.originalCurrency, locale)}</span>
                                ) : null}
                              </span>
                              <ActionMenu label={tCommon("actionsFor", { name: row.label })}>
                                <Menu.Item className={menuItemClass} onClick={() => setEditingRow(row.id)}>
                                  <Pencil className="size-3.5" />
                                  {tCommon("edit")}
                                </Menu.Item>
                                <Menu.Item
                                  className={`${menuItemClass} text-destructive`}
                                  onClick={() =>
                                    setPendingDelete({
                                      message: t("editor.confirmDelete", { title: row.label }),
                                      run: () => void deleteBudgetRow(tripId, row.id),
                                    })
                                  }
                                >
                                  <Trash2 className="size-3.5" />
                                  {tCommon("delete")}
                                </Menu.Item>
                              </ActionMenu>
                            </div>
                          </div>
                      </li>
                    ))}
                  </ul>
                  <div className="flex items-center gap-3 border-t pt-2 text-sm font-medium">
                    {table.rows.length > 1 ? (
                      <CheckBox
                        checked={allSelected}
                        ref={(input) => {
                          if (input) input.indeterminate = !allSelected && selected.length > 0;
                        }}
                        onChange={(event) =>
                          setIncluded(
                            table.rows.map((row) => row.id),
                            event.currentTarget.checked,
                          )
                        }
                        aria-label={t("sheets.countAll")}
                      />
                    ) : null}
                    <span className="flex-1">
                      {t("sheets.total")}
                      {allSelected ? null : (
                        <span className="ms-1.5 text-xs font-normal text-muted-foreground">
                          {t("sheets.selectedRows", { count: selected.length, total: table.rows.length })}
                        </span>
                      )}
                    </span>
                    <span>{formatMoney(total, table.currency, locale)}</span>
                  </div>
                  {shared && selected.length > 0 ? (
                    <TravelerLine totals={travelerTotals(selected, table.split, memberIds)} members={members} currency={table.currency} />
                  ) : null}
                  <FormDialog
                    title={t("sheets.addRowTitle", { table: table.title })}
                    triggerLabel={t("sheets.addRow")}
                    triggerIcon={<Plus />}
                    triggerVariant="outline"
                    triggerClassName="w-full sm:w-auto sm:justify-self-start"
                  >
                    <ActionForm action={addBudgetRow.bind(null, tripId, table.id)} submitLabel={t("sheets.addRow")}>
                      <RowFields members={members} currency={table.currency} tableSplit={table.split} />
                    </ActionForm>
                  </FormDialog>
                </CardContent>
              </Card>
            );
          })}
        </div>
        </>
      )}
      <DeleteDialog
        open={pendingDelete != null}
        onOpenChange={(open) => {
          if (!open) setPendingDelete(null);
        }}
        message={pendingDelete?.message ?? ""}
        onConfirm={() => {
          const run = pendingDelete?.run;
          setPendingDelete(null);
          run?.();
        }}
      />
    </section>
  );
}
