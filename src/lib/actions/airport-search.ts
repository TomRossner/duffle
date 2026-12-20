"use server";

import { placeInEnglish } from "@/lib/places";
import { currentUser } from "@/lib/trip-access";

/** A place typed in another language, in English, so the airport list (English only) can be searched for it. */
export async function placeInEnglishAction(text: string) {
  if (!(await currentUser())) return null;
  const query = String(text ?? "").trim();
  if (query.length < 2 || query.length > 120) return null;
  return placeInEnglish(query);
}
