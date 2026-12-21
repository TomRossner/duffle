/**
 * The facts the Privacy and Terms pages need from whoever runs Packstork. While any is null, both pages
 * mark the gap and show a "Draft" notice, so fill in all three before publishing.
 */
export const LEGAL: { operator: string | null; email: string | null; country: string | null } = {
  /** The person or company responsible for Packstork, by legal name. */
  operator: "Tom Rossner",
  /** An inbox someone reads, for privacy requests and questions. */
  email: "tomrossner2@gmail.com",
  /** The country whose law applies to the terms, as a two-letter code ("FR"), named in the reader's language. */
  country: "IL",
};

/** When the text of either page last changed. */
export const LEGAL_UPDATED = new Date("2026-12-21T00:00:00Z");

export const legalIsDraft = Object.values(LEGAL).some((value) => value === null);
