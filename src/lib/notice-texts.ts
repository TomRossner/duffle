import { LOCALES, type Locale } from "@/i18n/config";
import { messages as de } from "@/i18n/messages/de";
import { messages as en } from "@/i18n/messages/en";
import { messages as es } from "@/i18n/messages/es";
import { messages as fr } from "@/i18n/messages/fr";
import { messages as he } from "@/i18n/messages/he";
import { messages as ru } from "@/i18n/messages/ru";
import { translatorFor } from "@/i18n/server";
import type { Values } from "@/i18n/translate";

const ALL = { en, he, es, fr, de, ru } as const;

export type NoticeText = { title: string; body: string };
/** A notice's title and body in every language, so the bell can follow the app's language. */
export type NoticeTexts = Partial<Record<Locale, NoticeText>>;

/** Unicode isolate marks: a name in one script keeps its own direction inside a sentence in another. */
const isolate = (text: string) => `\u2068${text}\u2069`;
const ISOLATES = /[\u2066-\u2069]/g;

/**
 * Renders one notifications message in every language. `values` can be a function of the language,
 * for values that are text themselves (dates, reasons). An empty `name` reads as "A traveler".
 */
export function renderAll(message: string, values?: Values | ((locale: Locale) => Values)): Record<Locale, NoticeText> {
  return Object.fromEntries(
    LOCALES.map((locale) => {
      const t = translatorFor(locale, "notifications");
      const filled = { ...(typeof values === "function" ? values(locale) : values) };
      if ("name" in filled && !filled.name) filled.name = t("someone");
      for (const [key, value] of Object.entries(filled)) {
        if (typeof value === "string" && value) filled[key] = isolate(value.replace(ISOLATES, ""));
      }
      return [locale, { title: t.dynamic(`${message}.title`, filled), body: t.dynamic(`${message}.body`, filled) }];
    }),
  ) as Record<Locale, NoticeText>;
}

/** The text to show in a language: its own, or else the text stored when it was sent. */
export function pickText(texts: unknown, locale: Locale, stored: NoticeText): NoticeText {
  if (texts && typeof texts === "object" && locale in texts) {
    const text = (texts as NoticeTexts)[locale];
    if (text && typeof text.title === "string" && typeof text.body === "string") return text;
  }
  return stored;
}

// Placeholders whose values were already written in one language (a date, a list of flight changes), so
// re-rendering them in another would mix languages. Old notices that use them are left as they are.
const LOCALE_BOUND = new Set(["date", "changes", "route"]);

type Template = { message: string; title: string; bodies: string[] };

function templates(locale: Locale): Template[] {
  const out: Template[] = [];
  for (const [message, entry] of Object.entries(ALL[locale].notifications)) {
    if (!entry || typeof entry !== "object" || !("title" in entry) || !("body" in entry)) continue;
    const { title, body } = entry as { title: string; body: string | Record<string, string> };
    const bodies = typeof body === "string" ? [body] : Object.values(body);
    const all = [title, ...bodies].join(" ");
    if ([...all.matchAll(/\{(\w+)\}/g)].some(([, name]) => LOCALE_BOUND.has(name))) continue;
    out.push({ message, title, bodies });
  }
  return out;
}

const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Matches text against a template, returning the filled-in values, or null. */
function match(template: string, text: string): Values | null {
  const names: string[] = [];
  const pattern = template
    .split(/(\{\w+\})/)
    .map((part) => {
      const name = /^\{(\w+)\}$/.exec(part)?.[1];
      if (!name) return escape(part);
      if (names.includes(name)) return `\\k<${name}>`;
      names.push(name);
      return name === "count" ? `(?<${name}>\\d+)` : `(?<${name}>.+?)`;
    })
    .join("");
  const found = new RegExp(`^${pattern}$`, "s").exec(text);
  if (!found) return null;
  const values: Values = {};
  for (const name of names) {
    const value = found.groups![name];
    values[name] = name === "count" ? Number(value) : value;
  }
  return values;
}

/**
 * Works out which message an older notice was, from its stored title and body, and renders it in every
 * language. Returns null when it matches no message (or one whose values were tied to a language).
 */
export function guessTexts(stored: NoticeText): Record<Locale, NoticeText> | null {
  const title = stored.title.replace(ISOLATES, "");
  const body = stored.body.replace(ISOLATES, "");
  for (const locale of LOCALES) {
    const someone = translatorFor(locale, "notifications")("someone");
    for (const template of templates(locale)) {
      const fromTitle = match(template.title, title);
      if (!fromTitle) continue;
      for (const bodyTemplate of template.bodies) {
        const fromBody = match(bodyTemplate, body);
        if (!fromBody) continue;
        const values = { ...fromTitle, ...fromBody };
        // Shared values must agree between title and body.
        if (Object.keys(fromTitle).some((key) => key in fromBody && fromBody[key] !== fromTitle[key])) continue;
        if (values.name === someone) values.name = "";
        return renderAll(template.message, values);
      }
    }
  }
  return null;
}
