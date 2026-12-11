// How budget sheet rows are shared between travelers.
// Kept free of `@/` imports so `node --test` can load it directly.

export type BudgetSplitType = "EQUAL" | "EXACT" | "PERCENT";

/** A stored split. EQUAL with no shares means everyone on the trip, so people who join later are included. */
export type BudgetSplit = {
  type: BudgetSplitType;
  shares: { userId: string; amount?: number | null; percent?: number | null }[];
};

export type TravelerShare = { userId: string; amount: number };

export type SplitProblem = "splitPeople" | "exactSum" | "percentSum";

function cents(value: number) {
  return Math.round(value * 100);
}

/** Hands out `totalCents` in proportion to `weights`, giving leftover cents to the largest remainders so the parts add up exactly. */
function apportion(totalCents: number, weights: { userId: string; weight: number }[]): TravelerShare[] {
  const weightSum = weights.reduce((sum, item) => sum + item.weight, 0);
  if (weightSum <= 0) return weights.map((item) => ({ userId: item.userId, amount: 0 }));
  const raw = weights.map((item) => (totalCents * item.weight) / weightSum);
  const floors = raw.map(Math.floor);
  let left = totalCents - floors.reduce((sum, value) => sum + value, 0);
  const order = raw.map((value, index) => ({ index, rest: value - floors[index] })).sort((a, b) => b.rest - a.rest || a.index - b.index);
  for (const { index } of order) {
    if (left <= 0) break;
    floors[index] += 1;
    left -= 1;
  }
  return weights.map((item, index) => ({ userId: item.userId, amount: floors[index] / 100 }));
}

/** Whether a split stored on a table or row adds up, checked when it is saved. `typedAmount` is only needed for EXACT. */
export function checkSplit(split: BudgetSplit, typedAmount?: number): SplitProblem | null {
  if (split.type === "EQUAL") return null;
  if (split.shares.length === 0) return "splitPeople";
  if (split.type === "PERCENT") {
    const sum = split.shares.reduce((total, share) => total + cents(share.percent ?? 0), 0);
    return sum === 10000 ? null : "percentSum";
  }
  const sum = split.shares.reduce((total, share) => total + cents(share.amount ?? 0), 0);
  return typedAmount != null && sum === cents(typedAmount) ? null : "exactSum";
}

/**
 * Each traveler's part of a row, in the table's currency.
 * `amount` is the row in the table's currency; `typedAmount` is what was typed, which EXACT shares add up to.
 * Only current travelers get a part: a split that leans on someone who left reports a problem instead.
 */
export function splitRow(
  amount: number,
  typedAmount: number,
  split: BudgetSplit,
  memberIds: readonly string[],
): { shares: TravelerShare[] } | { problem: SplitProblem } {
  const total = cents(amount);
  const current = split.shares.filter((share) => memberIds.includes(share.userId));

  if (split.type === "EQUAL") {
    const people = split.shares.length === 0 ? [...memberIds] : current.map((share) => share.userId);
    if (people.length === 0) return { problem: "splitPeople" };
    return { shares: apportion(total, people.map((userId) => ({ userId, weight: 1 }))) };
  }

  const problem = checkSplit({ type: split.type, shares: current }, typedAmount);
  if (problem) return { problem };
  const weights = current.map((share) => ({
    userId: share.userId,
    weight: split.type === "PERCENT" ? cents(share.percent ?? 0) : cents(share.amount ?? 0),
  }));
  return { shares: apportion(total, weights) };
}

/** The row's own split, or the table's when the row has none. */
export function effectiveSplit(row: BudgetSplit | null, table: BudgetSplit) {
  return row ?? table;
}

/** Whether a split is the default: everyone on the trip, evenly. */
export function isEveryoneEvenly(split: BudgetSplit) {
  return split.type === "EQUAL" && split.shares.length === 0;
}

/** A split as the database holds it (Prisma decimals), as plain numbers. */
export function storedSplit(
  type: BudgetSplitType,
  shares: readonly { userId: string; amount?: unknown; percent: unknown }[],
): BudgetSplit {
  return {
    type,
    shares: shares.map((share) => ({
      userId: share.userId,
      amount: share.amount == null ? null : Number(share.amount),
      percent: share.percent == null ? null : Number(share.percent),
    })),
  };
}
