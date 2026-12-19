import { ArrowRight, PartyPopper } from "lucide-react";
import { Avatar } from "@/components/avatar";
import { SettlementFormToggle } from "@/components/money-panel";
import { PayButtons } from "@/components/payment-links";
import { paymentOptions, type PaymentHandles } from "@/lib/payment-links";
import { Money } from "@/components/money-view";
import { getT } from "@/i18n/server";
import { formatDate } from "@/lib/dates";
import { simplifyDebts, type BalanceRow } from "@/lib/money";
import { cn } from "@/lib/utils";

type Person = { id: string; name: string; imageKey?: string | null };

/** Who pays whom to settle the trip, each with a one-tap Record, plus where each traveler stands overall. */
export async function BalanceSummary({
  tripId,
  currency,
  people,
  balances,
  viewerId,
  payments = {},
}: {
  tripId: string;
  currency: string;
  people: Person[];
  balances: BalanceRow[];
  viewerId: string;
  /** Each traveler's PayPal.me, Bit and PayBox details, offered to whoever owes them. */
  payments?: Record<string, PaymentHandles & { hiddenPaymentOptions: string[] }>;
}) {
  const t = await getT("money");
  const tCommon = await getT("common");
  const byId = new Map(people.map((person) => [person.id, person]));
  const person = (id: string) => byId.get(id) ?? { id, name: t("balance.traveler"), imageKey: null };
  const label = (id: string) => (id === viewerId ? tCommon("you") : person(id).name);
  const transfers = simplifyDebts(balances);
  const moneyFormat = new Intl.NumberFormat(t.locale, { style: "currency", currency });
  const today = formatDate(new Date());

  if (balances.length === 0) {
    return <p className="text-sm text-muted-foreground">{t("balance.empty")}</p>;
  }

  const standings = [...balances].sort((a, b) => b.net - a.net);

  return (
    <div className="grid gap-5">
      {transfers.length === 0 ? (
        <p className="tone-green flex items-center gap-2 rounded-2xl px-4 py-3 text-sm font-medium">
          <PartyPopper className="size-4 text-[var(--tone-icon)]" aria-hidden />
          {t("balance.settledUp")}
        </p>
      ) : (
        <ul className="grid gap-2">
          {transfers.map((transfer) => {
            const from = person(transfer.fromUserId);
            const to = person(transfer.toUserId);
            const involvesViewer = from.id === viewerId || to.id === viewerId;
            return (
              <li
                key={`${transfer.fromUserId}-${transfer.toUserId}`}
                className={cn(
                  // Stacked on phones (who pays whom, then amount and Record); one line from sm up.
                  "grid gap-3 rounded-2xl bg-surface p-3.5 sm:flex sm:flex-wrap sm:items-center sm:gap-x-4",
                  involvesViewer && "ring-1 ring-primary/30",
                )}
              >
                <div className="flex min-w-0 flex-1 items-center gap-3">
                  {/* The pair never wraps, so the arrow always sits between the two faces. */}
                  <span className="flex shrink-0 items-center gap-1.5" aria-hidden>
                    <Avatar name={from.name} userId={from.id} imageKey={from.imageKey} size="md" />
                    <ArrowRight className="size-4 text-muted-foreground rtl:rotate-180" />
                    <Avatar name={to.name} userId={to.id} imageKey={to.imageKey} size="md" />
                  </span>
                  <p className="min-w-0 text-sm leading-snug [overflow-wrap:anywhere]">
                    <bdi className="font-medium">{label(from.id)}</bdi>{" "}
                    <span className="text-muted-foreground">{from.id === viewerId ? t("balance.youPay") : t("balance.pays")}</span>{" "}
                    <bdi className="font-medium">{to.id === viewerId ? t("balance.you") : to.name}</bdi>
                  </p>
                </div>
                {from.id === viewerId && payments[to.id] ? (
                  <PayButtons
                    options={paymentOptions(payments[to.id], transfer.amount, currency, payments[to.id].hiddenPaymentOptions)}
                    amountText={moneyFormat.format(transfer.amount)}
                    className="sm:order-last sm:basis-full"
                  />
                ) : null}
                <div className="flex items-center justify-between gap-3 border-t border-border/60 pt-3 sm:justify-end sm:border-0 sm:pt-0">
                  <Money amount={transfer.amount} currency={currency} className="font-heading text-lg font-semibold whitespace-nowrap tabular-nums" />
                  <SettlementFormToggle
                    tripId={tripId}
                    members={people}
                    currency={currency}
                    defaults={{ fromUserId: from.id, toUserId: to.id, amount: transfer.amount, date: today }}
                    triggerLabel={
                      <>
                        <span aria-hidden>{t("settleUp.record")}</span>
                        <span className="sr-only">{t("settleUp.recordLabel", { from: from.name, to: to.name })}</span>
                      </>
                    }
                  />
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <div className="grid gap-2">
        <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">{t("balance.standings")}</p>
        <ul className="flex flex-wrap gap-2">
          {standings.map((row) => {
            const who = person(row.userId);
            const owed = row.net > 0.009;
            const owes = row.net < -0.009;
            // "You get back", "Sam gets back": the viewer's own row takes the second-person verb.
            const self = row.userId === viewerId;
            const verb = owed ? (self ? "balance.youGetBack" : "balance.getsBack") : self ? "balance.youOwe" : "balance.owes";
            return (
              <li
                key={row.userId}
                className={cn(
                  "inline-flex items-center gap-2 rounded-full py-1 ps-1 pe-3 text-sm",
                  owed ? "tone-green" : owes ? "tone-rose" : "bg-surface",
                )}
              >
                <Avatar name={who.name} userId={who.id} imageKey={who.imageKey} />
                <bdi className="font-medium">{label(row.userId)}</bdi>
                {owed || owes ? (
                  <span>
                    {t.rich(verb, {
                      amount: <Money amount={Math.abs(row.net)} currency={currency} className="font-semibold" />,
                    })}
                  </span>
                ) : (
                  <span className="text-muted-foreground">{t("balance.settled")}</span>
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
