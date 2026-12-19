/** One country's rule for one passport. Days, when known, is how long a stay is allowed without a visa. */
export type EntryRequirement =
  | { kind: "home" }
  | { kind: "free"; days?: number }
  | { kind: "eta" }
  | { kind: "arrival" }
  | { kind: "evisa" }
  | { kind: "visa" }
  | { kind: "refused" };

/** Reads one short code from the bundled table (see scripts/build-visa-data.mjs). */
export function readRequirement(code: string): EntryRequirement | null {
  if (/^\d+$/.test(code)) return { kind: "free", days: Number(code) };
  switch (code) {
    case "vf":
      return { kind: "free" };
    case "et":
      return { kind: "eta" };
    case "oa":
      return { kind: "arrival" };
    case "ev":
      return { kind: "evisa" };
    case "vr":
      return { kind: "visa" };
    case "na":
      return { kind: "refused" };
    case "-":
      return { kind: "home" };
    default:
      return null;
  }
}

const RANK: Record<EntryRequirement["kind"], number> = { home: 0, free: 1, eta: 2, arrival: 3, evisa: 4, visa: 5, refused: 6 };

/** The passport that makes entry easiest: fewest steps first, then the longest visa-free stay. */
export function easiest<T extends { requirement: EntryRequirement | null }>(options: T[]): T | null {
  let best: T | null = null;
  for (const option of options) {
    if (!option.requirement) continue;
    if (!best?.requirement) {
      best = option;
      continue;
    }
    const a = RANK[option.requirement.kind];
    const b = RANK[best.requirement.kind];
    const days = (entry: EntryRequirement) => (entry.kind === "free" ? (entry.days ?? 9999) : 0);
    if (a < b || (a === b && days(option.requirement) > days(best.requirement))) best = option;
  }
  return best;
}
