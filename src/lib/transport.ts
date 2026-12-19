import type { Translator } from "@/i18n/translate";

/** "Eurostar 9014", or the mode ("Train") when nothing names it. */
export function transportName(
  transport: { mode: string; operator: string | null; number: string | null },
  t: Pick<Translator<"transport">, "dynamic">,
) {
  const name = [transport.operator, transport.number].filter(Boolean).join(" ");
  return name || t.dynamic(`modes.${transport.mode}`, undefined, transport.mode);
}
