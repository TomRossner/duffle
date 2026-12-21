/**
 * A paragraph, or a list of points. Text may hold <b>, the links <privacy>, <terms>, <googlePrivacy> and
 * <mapsTerms>, and the facts {operator}, {email} and {country} from src/lib/legal.ts.
 */
export type LegalBlock = string | string[];

export type LegalDocument = {
  title: string;
  /** For search engines and link previews. */
  description: string;
  intro: string;
  sections: { title: string; body: LegalBlock[] }[];
};

export type LegalText = {
  /** "Last updated {date}" */
  updated: string;
  /** Shown while a fact in src/lib/legal.ts is missing, with what stands in for each one. */
  draft: string;
  missing: { operator: string; email: string; country: string };
  /** Says which language counts when they differ. Null in English. */
  translationNote: string | null;
  privacy: LegalDocument;
  terms: LegalDocument;
};
