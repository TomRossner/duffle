/** The youngest age for an account, as the Privacy and Terms pages say (src/legal). */
export const MINIMUM_AGE = 16;

/** Accounts made since this day must have a birth date. Older ones made with Google were never asked for it. */
const BIRTH_DATE_SINCE = new Date("2026-12-21T00:00:00Z");

/** Whether someone born on this day has reached the minimum age. Both dates count as UTC days. */
export function isOldEnough(birthDate: Date, now = new Date()) {
  const reached = Date.UTC(birthDate.getUTCFullYear() + MINIMUM_AGE, birthDate.getUTCMonth(), birthDate.getUTCDate());
  return reached <= now.getTime();
}

/** Whether an account still has to give its birth date before using the app: Google doesn't tell us one. */
export function needsBirthDate(account: { birthDate: Date | null; createdAt: Date }) {
  return !account.birthDate && account.createdAt >= BIRTH_DATE_SINCE;
}
