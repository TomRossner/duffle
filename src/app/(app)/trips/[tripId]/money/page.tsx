import { Calculator, Check, ChevronDown, HandCoins, Paperclip, PieChart, ReceiptText, Scale, Wallet } from "lucide-react";
import { Avatar } from "@/components/avatar";
import { BalanceSummary } from "@/components/balance-summary";
import { BudgetSheets } from "@/components/budget-sheets";
import { ExpenseCategoryIcon } from "@/components/expense-category";
import { IconTile } from "@/components/icon-tile";
import { PageHeader, SectionHeading } from "@/components/page-header";
import { ExpenseRowMenu } from "@/components/expense-editor";
import { ExpenseSearch } from "@/components/expense-search";
import { ExpenseFormToggle, SettlementFormToggle } from "@/components/money-panel";
import { SplitTypeIcon } from "@/components/split-type";
import { ConvertCurrencyButton, DisplayCurrencyProvider, Money, OriginalAmount } from "@/components/money-view";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/empty-state";
import { MoneyTabs } from "@/components/money-tabs";
import { TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { createExpense, deleteExpense, markExpensePaid, markExpenseUnpaid, scanReceipt, updateExpense } from "@/lib/actions/expenses";
import { cookies } from "next/headers";
import { getT } from "@/i18n/server";
import type { Translator } from "@/i18n/translate";
import { formatDate, formatDateLong } from "@/lib/dates";
import { MONEY_TAB_COOKIE } from "@/lib/constants";
import { EXPENSE_CATEGORY_LABELS } from "@/lib/expense-categories";
import { storedSplit } from "@/lib/budget-split";
import { convertToBase } from "@/lib/fx";
import { netBalances } from "@/lib/money";
import { prisma } from "@/lib/prisma";
import { acceptedMembers, requireTrip } from "@/lib/trip-access";
import { cn, formatMoney, roundMoney } from "@/lib/utils";

function firstName(name: string) {
  return name.trim().split(/\s+/)[0] || name;
}

/** "You paid Sam", "Sam paid you" or "Sam paid Alex". */
function paymentTitle(
  t: Translator<"money">,
  payer: { id: string; name: string },
  recipient: { id: string; name: string },
  viewerId: string,
) {
  if (payer.id === viewerId) return t("list.youPaid", { recipient: firstName(recipient.name) });
  if (recipient.id === viewerId) return t("list.paidYou", { payer: firstName(payer.name) });
  return t("list.payment", { payer: firstName(payer.name), recipient: firstName(recipient.name) });
}

export default async function MoneyPage({ params }: { params: Promise<{ tripId: string }> }) {
  const { tripId } = await params;
  // Opens on the tab used last; Spent otherwise.
  const openTab = (await cookies()).get(MONEY_TAB_COOKIE)?.value === "planned" ? "planned" : "actual";
  const { trip, user } = await requireTrip(tripId);
  const t = await getT("money");
  const tCommon = await getT("common");
  const tLabels = await getT("labels");
  const [members, expenses, budgetTables] = await Promise.all([
    acceptedMembers(tripId),
    prisma.expense.findMany({
      where: { tripId },
      include: { shares: { include: { user: true } }, paidBy: true },
      orderBy: { date: "asc" },
    }),
    prisma.budgetTable.findMany({
      where: { tripId },
      include: { shares: true, rows: { include: { paidBy: true, shares: true }, orderBy: { sortOrder: "asc" } } },
      orderBy: { sortOrder: "asc" },
    }),
  ]);

  // Each traveler's budget adds tables in other currencies at today's rate.
  const otherCurrencies = [...new Set(budgetTables.map((table) => table.currency))].filter((code) => code !== trip.baseCurrency);
  const rates: Record<string, number | null> = Object.fromEntries(
    await Promise.all(
      otherCurrencies.map(async (code) => {
        const converted = await convertToBase(1, code, trip.baseCurrency);
        return [code, "error" in converted ? null : converted.rate] as const;
      }),
    ),
  );
  const people = members.map((member) => ({
    id: member.userId,
    name: firstName(member.user.name),
    imageKey: member.user.imageKey,
  }));
  const planned = expenses.filter((expense) => expense.phase === "PLANNED");
  const actual = expenses.filter((expense) => expense.phase === "ACTUAL" && expense.category !== "SETTLEMENT");
  const settlements = expenses.filter((expense) => expense.category === "SETTLEMENT");
  const paidPlanned = planned.filter((expense) => expense.paid);
  const spending = [...actual, ...paidPlanned];
  const ledger = [...spending, ...settlements].sort(
    (a, b) => a.date.getTime() - b.date.getTime() || a.createdAt.getTime() - b.createdAt.getTime(),
  );
  const balances = netBalances(
    ledger.map((expense) => ({
      paidById: expense.paidById,
      amountInBase: Number(expense.amountInBase),
      fxRate: Number(expense.fxRate),
      shares: expense.shares.map((share) => ({ userId: share.userId, amount: Number(share.amount) })),
    })),
  );
  const groupTotal = roundMoney(spending.reduce((total, expense) => total + Number(expense.amountInBase), 0));
  const yourShare = roundMoney(
    spending.reduce(
      (total, expense) =>
        total +
        expense.shares
          .filter((share) => share.userId === user.id)
          .reduce((sum, share) => sum + Number(share.amount) * Number(expense.fxRate), 0),
      0,
    ),
  );
  const viewerName = (person: { id: string; name: string }) =>
    person.id === user.id ? tCommon("you") : firstName(person.name);
  const searchEntries = ledger.map((expense) => {
    const recipient = expense.category === "SETTLEMENT" ? expense.shares[0]?.user : null;
    return {
      id: expense.id,
      title: recipient ? paymentTitle(t, expense.paidBy, recipient, user.id) : expense.title,
      category: expense.category,
      categoryLabel: tLabels.dynamic(
        `expenseCategories.${expense.category}`,
        undefined,
        EXPENSE_CATEGORY_LABELS[expense.category as keyof typeof EXPENSE_CATEGORY_LABELS] ?? expense.category,
      ),
      dateLabel: formatDateLong(expense.date, t.locale),
      amount: Number(expense.amountInBase),
      original:
        expense.currency === trip.baseCurrency ? null : formatMoney(Number(expense.amount), expense.currency, t.locale),
      paidBy: viewerName(expense.paidBy),
      people: expense.shares.map((share) => firstName(share.user.name)),
      notes: expense.notes,
    };
  });
  const yourNet = balances.find((row) => row.userId === user.id)?.net ?? 0;

  return (
    // Spent is what people come here for during a trip, so it opens first unless the budget was open last.
    <MoneyTabs defaultValue={openTab} className="grid gap-6">
      <PageHeader
        as="h2"
        title={t("head.title")}
        description={t("head.intro")}
        actions={
          <TabsList className="w-full sm:w-fit">
            <TabsTrigger value="actual">
              <ReceiptText aria-hidden />
              {t("tabs.actual")}
            </TabsTrigger>
            <TabsTrigger value="planned">
              <Calculator aria-hidden />
              {t("tabs.planned")}
            </TabsTrigger>
          </TabsList>
        }
      />
      <TabsContent value="planned" className="grid gap-6">
        <BudgetSheets
          tripId={tripId}
          currency={trip.baseCurrency}
          members={people}
          rates={rates}
          tables={budgetTables.map((table) => ({
            id: table.id,
            title: table.title,
            currency: table.currency,
            split: storedSplit(table.splitType, table.shares),
            rows: table.rows.map((row) => ({
              id: row.id,
              label: row.label,
              amount: Number(row.amount),
              originalAmount: row.originalAmount == null ? null : Number(row.originalAmount),
              originalCurrency: row.originalCurrency,
              note: row.note,
              startDate: row.startDate ? formatDate(row.startDate) : null,
              endDate: row.endDate ? formatDate(row.endDate) : null,
              paidBy: row.paidBy
                ? { id: row.paidBy.id, name: firstName(row.paidBy.name), imageKey: row.paidBy.imageKey }
                : null,
              split: row.splitType ? storedSplit(row.splitType, row.shares) : null,
            })),
          }))}
        />
      </TabsContent>
      <TabsContent value="actual">
        <DisplayCurrencyProvider tripId={tripId} base={trip.baseCurrency}>
          <div className="grid gap-6">
            <div className="grid gap-3 sm:grid-cols-3">
              <Stat
                icon={<Wallet />}
                iconTone="tone-sky"
                label={t("stats.groupSpending")}
                hint={t("stats.expensesSoFar", { count: spending.length })}
              >
                <Money amount={groupTotal} />
              </Stat>
              <Stat icon={<PieChart />} iconTone="tone-violet" label={t("stats.yourShare")} hint={t("stats.yourShareHint")}>
                <Money amount={yourShare} />
              </Stat>
              <Stat
                icon={<Scale />}
                iconTone={yourNet > 0.009 ? "tone-green" : yourNet < -0.009 ? "tone-rose" : "tone-slate"}
                label={yourNet > 0.009 ? t("stats.getBack") : yourNet < -0.009 ? t("stats.owe") : t("stats.balance")}
                hint={
                  yourNet > 0.009
                    ? t("stats.getBackHint")
                    : yourNet < -0.009
                      ? t("stats.oweHint")
                      : t("stats.balanceHint")
                }
                tone={yourNet > 0.009 ? "good" : yourNet < -0.009 ? "bad" : undefined}
              >
                {Math.abs(yourNet) > 0.009 ? (
                  <bdi dir="ltr">
                    {yourNet > 0 ? "+" : "−"}
                    <Money amount={Math.abs(yourNet)} />
                  </bdi>
                ) : (
                  t("stats.settled")
                )}
              </Stat>
            </div>

            <div className="grid gap-2 sm:flex sm:flex-wrap sm:items-start">
              <ExpenseFormToggle
                label={t("add.title")}
                description={t("add.description", { currency: trip.baseCurrency })}
                action={createExpense.bind(null, tripId, "ACTUAL")}
                scanReceipt={scanReceipt.bind(null, tripId)}
                members={people}
                currency={trip.baseCurrency}
                submitLabel={t("add.submit")}
              />
              <SettlementFormToggle tripId={tripId} members={people} currency={trip.baseCurrency} />
              <div className="sm:ms-auto">
                <ConvertCurrencyButton />
              </div>
            </div>

            <section className="grid gap-4 rounded-3xl bg-card p-4 shadow-soft ring-1 ring-foreground/[0.05] sm:p-5">
              <div className="flex items-start gap-3">
                <IconTile tone="tone-orange" className="size-10 rounded-2xl [&_svg]:size-5">
                  <HandCoins />
                </IconTile>
                <SectionHeading title={t("settle.title")} description={t("settle.description")} />
              </div>
              <BalanceSummary
                tripId={tripId}
                currency={trip.baseCurrency}
                people={people}
                balances={balances}
                viewerId={user.id}
                payments={Object.fromEntries(
                  (
                    await prisma.user.findMany({
                      where: { id: { in: people.map((person) => person.id) } },
                      select: { id: true, paypalMe: true, bit: true, paybox: true, hiddenPaymentOptions: true },
                    })
                  ).map(({ id, ...handles }) => [id, handles]),
                )}
              />
            </section>

            <section className="grid gap-3">
              <SectionHeading title={t("list.heading")} />
              {ledger.length > 0 ? <ExpenseSearch entries={searchEntries} /> : null}
              <ExpenseList
                tripId={tripId}
                currency={trip.baseCurrency}
                members={people}
                viewerId={user.id}
                rows={ledger}
              />
            </section>
          </div>
        </DisplayCurrencyProvider>
      </TabsContent>
    </MoneyTabs>
  );
}

function Stat({
  icon,
  iconTone,
  label,
  hint,
  tone,
  children,
}: {
  icon: React.ReactNode;
  iconTone: string;
  label: string;
  hint: string;
  tone?: "good" | "bad";
  children: React.ReactNode;
}) {
  return (
    <div className="grid content-start gap-1 rounded-3xl bg-card p-4 shadow-soft ring-1 ring-foreground/[0.05]">
      <span className="flex items-center gap-2 text-xs font-semibold text-muted-foreground">
        <IconTile tone={iconTone} className="size-8 rounded-xl [&_svg]:size-4">
          {icon}
        </IconTile>
        {label}
      </span>
      <span
        className={cn(
          "mt-1 font-heading text-2xl font-semibold tabular-nums",
          tone === "good" && "text-success",
          tone === "bad" && "text-destructive",
        )}
      >
        {children}
      </span>
      <span className="text-xs text-muted-foreground">{hint}</span>
    </div>
  );
}

type LedgerRow = {
  id: string;
  phase: string;
  paid: boolean;
  title: string;
  category: string;
  amount: { toString(): string };
  currency: string;
  amountInBase: { toString(): string };
  fxRate: { toString(): string };
  date: Date;
  createdAt: Date;
  notes: string | null;
  receiptKey: string | null;
  receiptType: string | null;
  splitType: string;
  paidBy: { id: string; name: string; imageKey: string | null };
  manualRate: boolean;
  shares: {
    user: { id: string; name: string; imageKey: string | null };
    amount: { toString(): string };
    percent: { toString(): string } | null;
  }[];
};

async function ExpenseList({
  tripId,
  currency,
  members,
  viewerId,
  rows,
}: {
  tripId: string;
  currency: string;
  members: { id: string; name: string; imageKey?: string | null }[];
  viewerId: string;
  rows: LedgerRow[];
}) {
  const t = await getT("money");
  if (rows.length === 0) {
    return (
      <EmptyState icon={Wallet} title={t("list.emptyTitle")}>
        {t("list.emptyBody")}
      </EmptyState>
    );
  }

  // Newest day first, newest entry first within a day.
  const days = new Map<string, LedgerRow[]>();
  for (const row of [...rows].reverse()) {
    const key = formatDate(row.date);
    days.set(key, [...(days.get(key) ?? []), row]);
  }

  return (
    <div className="grid gap-5">
      {[...days.values()].map((dayRows) => {
        const dayTotal = roundMoney(
          dayRows
            .filter((row) => row.category !== "SETTLEMENT")
            .reduce((total, row) => total + Number(row.amountInBase), 0),
        );
        return (
          <div key={formatDate(dayRows[0].date)} className="grid gap-2">
            <div className="flex items-baseline justify-between gap-3 px-1 text-xs font-semibold text-muted-foreground">
              <span>{formatDateLong(dayRows[0].date, t.locale)}</span>
              {dayTotal > 0 ? <span>{t.rich("list.spent", { amount: <Money amount={dayTotal} /> })}</span> : null}
            </div>
            <ul className="divide-y divide-foreground/[0.06] rounded-3xl bg-card shadow-soft ring-1 ring-foreground/[0.05]">
              {dayRows.map((row) => (
                <ExpenseItem
                  key={row.id}
                  tripId={tripId}
                  currency={currency}
                  members={members}
                  viewerId={viewerId}
                  row={row}
                />
              ))}
            </ul>
          </div>
        );
      })}
    </div>
  );
}

async function ExpenseItem({
  tripId,
  currency,
  members,
  viewerId,
  row,
}: {
  tripId: string;
  currency: string;
  members: { id: string; name: string; imageKey?: string | null }[];
  viewerId: string;
  row: LedgerRow;
}) {
  const t = await getT("money");
  const tCommon = await getT("common");
  const tReceipts = await getT("receipts");
  const settlement = row.category === "SETTLEMENT";
  const name = (person: { id: string; name: string }) =>
    person.id === viewerId ? tCommon("you") : firstName(person.name);
  const fxRate = Number(row.fxRate);
  const recipient = settlement ? row.shares[0]?.user : null;
  const tLabels = await getT("labels");
  const categoryLabel = tLabels.dynamic(
    `expenseCategories.${row.category}`,
    undefined,
    EXPENSE_CATEGORY_LABELS[row.category as keyof typeof EXPENSE_CATEGORY_LABELS] ?? row.category,
  );
  const viewerShare = row.shares.find((share) => share.user.id === viewerId);
  const yourPart = viewerShare ? roundMoney(Number(viewerShare.amount) * fxRate) : null;

  return (
    <li
      data-expense-id={row.id}
      className="flex scroll-mt-24 items-start gap-3 px-3.5 py-3.5 transition-[background-color,box-shadow] duration-500 first:rounded-t-3xl last:rounded-b-3xl data-flash:bg-primary/10 data-flash:ring-2 data-flash:ring-primary data-flash:ring-inset"
    >
      <span title={categoryLabel}>
        <ExpenseCategoryIcon category={row.category} className="size-9 rounded-xl" />
      </span>
      <div className="grid min-w-0 flex-1 gap-1">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-medium">
            {settlement && recipient ? paymentTitle(t, row.paidBy, recipient, viewerId) : row.title}
          </span>
          <span className="sr-only">{categoryLabel}</span>
          {row.phase === "PLANNED" ? <Badge variant="outline">{t("list.fromPlan")}</Badge> : null}
          {row.phase === "ACTUAL" && row.paid && !settlement ? (
            <Badge className="tone-green [&_svg]:text-[var(--tone-icon)]">
              <Check aria-hidden />
              {t("list.paid")}
            </Badge>
          ) : null}
          {row.manualRate ? <span className="text-xs text-muted-foreground">{t("list.customRate")}</span> : null}
        </div>
        {settlement ? null : (
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1.5">
              <Avatar name={row.paidBy.name} userId={row.paidBy.id} imageKey={row.paidBy.imageKey} />
              <span>
                {t.rich("list.whoPaid", {
                  name: <span className="font-medium text-foreground">{name(row.paidBy)}</span>,
                })}
              </span>
            </span>
            {yourPart != null ? (
              <span className="font-medium text-foreground">
                {t.rich("ledger.yourPart", { amount: <Money amount={yourPart} /> })}
              </span>
            ) : null}
          </div>
        )}
        {settlement ? null : (
          // Who owes what for this expense, folded away until wanted.
          <details className="group/split text-xs text-muted-foreground">
            <summary className="inline-flex cursor-pointer list-none items-center gap-1 rounded-full hover:text-foreground [&::-webkit-details-marker]:hidden">
              <SplitTypeIcon splitType={row.splitType} />
              {t("ledger.splitWays", { count: row.shares.length })}
              <ChevronDown className="size-3.5 transition-transform group-open/split:rotate-180" aria-hidden />
            </summary>
            <ul className="mt-1.5 flex flex-wrap gap-1.5">
              {row.shares.map((share) => (
                <li key={share.user.id} className="inline-flex items-center gap-1.5 rounded-full bg-surface py-0.5 ps-0.5 pe-2.5">
                  <Avatar name={share.user.name} userId={share.user.id} imageKey={share.user.imageKey} />
                  {name(share.user)} <Money amount={roundMoney(Number(share.amount) * fxRate)} className="font-medium text-foreground" />
                </li>
              ))}
            </ul>
          </details>
        )}
        {row.notes ? <p className="text-xs text-muted-foreground"><bdi>{row.notes}</bdi></p> : null}
        {row.receiptKey ? (
          <a
            href={`/api/files/${row.receiptKey}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex w-fit items-center gap-1 text-xs font-medium text-primary underline-offset-4 hover:underline"
          >
            <Paperclip className="size-3.5" aria-hidden />
            {tReceipts("open")}
          </a>
        ) : null}
      </div>
      <div className="flex shrink-0 flex-col items-end gap-0.5 pt-0.5">
        <Money amount={Number(row.amountInBase)} className="font-semibold" />
        <OriginalAmount amount={Number(row.amount)} currency={row.currency} />
      </div>
      <ExpenseRowMenu
        title={row.title}
        action={updateExpense.bind(null, tripId, row.id)}
        members={members}
        currency={currency}
        defaults={{
          title: row.title,
          amount: Number(row.amount).toString(),
          currency: row.currency,
          manualRate: row.manualRate ? Number(row.fxRate).toString() : "",
          date: formatDate(row.date),
          category: row.category,
          paidById: row.paidBy.id,
          splitType: row.splitType,
          participantIds: row.shares.map((share) => share.user.id),
          shareAmounts: Object.fromEntries(row.shares.map((share) => [share.user.id, Number(share.amount).toString()])),
          sharePercents: Object.fromEntries(
            row.shares.map((share) => [share.user.id, share.percent == null ? "" : Number(share.percent).toString()]),
          ),
          notes: row.notes ?? "",
          receipt: row.receiptKey ? { key: row.receiptKey, type: row.receiptType } : null,
        }}
        scanReceipt={scanReceipt.bind(null, tripId)}
        markPaid={
          !settlement
            ? {
                paid: row.paid,
                action: (row.paid ? markExpenseUnpaid : markExpensePaid).bind(null, tripId, row.id),
              }
            : undefined
        }
        remove={deleteExpense.bind(null, tripId, row.id)}
      />
    </li>
  );
}
