import assert from "node:assert/strict";
import test from "node:test";
import de from "../legal/de.ts";
import en from "../legal/en.ts";
import es from "../legal/es.ts";
import fr from "../legal/fr.ts";
import he from "../legal/he.ts";
import ru from "../legal/ru.ts";
import { isOldEnough, MINIMUM_AGE, needsBirthDate } from "./age.ts";

const day = (value: string) => new Date(`${value}T00:00:00Z`);

test("people are old enough from their birthday on", () => {
  const now = new Date("2026-12-21T15:30:00Z");
  assert.equal(isOldEnough(day("2010-12-20"), now), true);
  assert.equal(isOldEnough(day("2010-12-21"), now), true);
  assert.equal(isOldEnough(day("2010-12-22"), now), false);
  assert.equal(isOldEnough(day("1950-01-01"), now), true);
});

test("someone born on 29 February is old enough on that day", () => {
  assert.equal(isOldEnough(day("2012-02-29"), day("2028-02-28")), false);
  assert.equal(isOldEnough(day("2012-02-29"), day("2028-02-29")), true);
});

test("only accounts made since the check began must give a birth date", () => {
  assert.equal(needsBirthDate({ birthDate: null, createdAt: day("2026-12-20") }), false);
  assert.equal(needsBirthDate({ birthDate: null, createdAt: day("2026-12-22") }), true);
  assert.equal(needsBirthDate({ birthDate: day("1990-05-14"), createdAt: day("2026-12-22") }), false);
});

test("the Privacy and Terms pages name the same minimum age in every language", () => {
  for (const text of [de, en, es, fr, he, ru]) {
    for (const page of [text.privacy, text.terms]) {
      assert.match(JSON.stringify(page.sections), new RegExp(`\\b${MINIMUM_AGE}\\b`));
    }
  }
});
