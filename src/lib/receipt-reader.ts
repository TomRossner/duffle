import { z } from "zod";
import { agentLanguageRule, type Locale } from "@/i18n/config";
import { CURRENCIES } from "@/lib/constants";
import { cleanReadDate, readFileWithModel } from "@/lib/document-reader";

/** The categories a receipt is sorted into; anything else is OTHER. */
export const RECEIPT_CATEGORIES = [
  "FOOD",
  "GROCERIES",
  "LIQUOR",
  "TAXI",
  "TRAIN",
  "TRANSPORT",
  "GAS",
  "PARKING",
  "ACTIVITY",
  "STAY",
  "CLOTHING",
  "GIFTS",
  "MEDICAL",
  "PHONE",
  "OTHER",
] as const;

const instructions = (locale: Locale) => `You read one receipt, bill or invoice from a photo or PDF and copy what a traveler needs to log it as a shared trip expense.

- merchant: the shop, restaurant or company, as printed (for example "Time Out Market" or "Uber"). Short: no address, legal suffix or branch number.
- total: the final amount paid, including tax and any tip written on it. Never a subtotal, a single line, the change or the amount tendered. A number, like 42.5.
- currency: the ISO 4217 code of the total, such as EUR, USD, GBP or ILS. Work it out from the symbol and the country on the receipt (€ in Portugal is EUR, $ in Canada is CAD). Null when you can't tell.
- date: the purchase date as YYYY-MM-DD. Read day-month order the way the receipt's country writes dates.
- category: what was bought. FOOD (restaurant, café, bar food), GROCERIES (supermarket), LIQUOR (drinks bought to take away), TAXI (taxi or ride-hailing), TRAIN, TRANSPORT (bus, metro, ferry, other fares), GAS (fuel), PARKING, ACTIVITY (tickets, tours, museums), STAY (hotel or rental), CLOTHING, GIFTS, MEDICAL (pharmacy, doctor), PHONE (SIM, eSIM, top-up), or OTHER.
- title: a short name for the expense for the trip's list, like "Dinner at Time Out Market" or "Taxi to the airport". ${agentLanguageRule(locale, "the title")}

Use null for anything not printed, unreadable, or that you aren't sure of. Never guess an amount.`;

const output = z.object({
  merchant: z.string().nullable(),
  total: z.number().nullable(),
  currency: z.string().nullable(),
  date: z.string().nullable(),
  category: z.enum(RECEIPT_CATEGORIES).nullable(),
  title: z.string().nullable(),
});

export type ReceiptFacts = {
  title: string | null;
  amount: string | null;
  currency: string | null;
  date: string | null;
  category: (typeof RECEIPT_CATEGORIES)[number] | null;
};

/** Read the merchant, total, currency, date and kind of spending from a receipt. Null when the reader is off or fails. */
export async function readReceiptFacts(bytes: Uint8Array, mediaType: string, locale: Locale): Promise<ReceiptFacts | null> {
  const read = await readFileWithModel({
    instructions: instructions(locale),
    prompt: "Read this receipt.",
    schema: output,
    bytes,
    mediaType,
  });
  if (!read) return null;
  const currency = read.currency?.trim().toUpperCase() ?? "";
  const total = read.total;
  const amount = total !== null && Number.isFinite(total) && total > 0 && total < 1e9 ? String(Math.round(total * 100) / 100) : null;
  const title = (read.title ?? read.merchant)?.replace(/\s+/g, " ").trim().slice(0, 120) || null;
  return {
    title,
    amount,
    currency: (CURRENCIES as readonly string[]).includes(currency) ? currency : null,
    date: cleanReadDate(read.date),
    category: read.category && (RECEIPT_CATEGORIES as readonly string[]).includes(read.category) ? read.category : null,
  };
}
