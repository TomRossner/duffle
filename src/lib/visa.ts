import data from "@/lib/visa-data.json";
import { readRequirement, easiest, type EntryRequirement } from "@/lib/visa-rules";

export type { EntryRequirement } from "@/lib/visa-rules";

const table = data as { countries: string[]; rows: Record<string, string> };
const column = new Map(table.countries.map((code, index) => [code, index]));
const parsed = new Map<string, string[]>();

/** What `destination` asks of someone holding a `passport` from that country, or null when the data has no answer. */
export function entryRequirement(passport: string, destination: string): EntryRequirement | null {
  const from = passport.toUpperCase();
  const to = destination.toUpperCase();
  if (from === to) return { kind: "home" };
  const index = column.get(to);
  const row = table.rows[from];
  if (index === undefined || !row) return null;
  if (!parsed.has(from)) parsed.set(from, row.split(" "));
  return readRequirement(parsed.get(from)![index] ?? "");
}

/** The easiest way in for a traveler with several passports, and which passport gives it. */
export function bestEntry(passports: readonly string[], destination: string) {
  return easiest(passports.map((passport) => ({ passport, requirement: entryRequirement(passport, destination) })));
}
