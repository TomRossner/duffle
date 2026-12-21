import type { Locale } from "@/i18n/config";
import de from "./de";
import en from "./en";
import es from "./es";
import fr from "./fr";
import he from "./he";
import ru from "./ru";
import type { LegalText } from "./types";

/** The Privacy and Terms pages in every language. Only server pages read it, so none of it is sent to the browser twice. */
export const LEGAL_TEXTS: Record<Locale, LegalText> = { en, he, es, fr, de, ru };
