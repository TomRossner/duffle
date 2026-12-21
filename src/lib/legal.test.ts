import assert from "node:assert/strict";
import test from "node:test";
import de from "../legal/de.ts";
import en from "../legal/en.ts";
import es from "../legal/es.ts";
import fr from "../legal/fr.ts";
import he from "../legal/he.ts";
import ru from "../legal/ru.ts";
import type { LegalText } from "../legal/types.ts";

/** The links, bold text and facts in a text, in any order: languages may move them within a sentence. */
const markup = (text: string) => (text.match(/<\/?\w+>|\{\w+\}/g) ?? []).sort();

/** Each paragraph as its markup, each list as its points' markup. */
const outline = (text: LegalText) =>
  ([text.privacy, text.terms] as const).map((page) => ({
    intro: markup(page.intro),
    sections: page.sections.map(({ body }) => body.map((block) => (typeof block === "string" ? markup(block) : block.map(markup)))),
  }));

for (const [name, text] of Object.entries({ de, es, fr, he, ru })) {
  test(`the ${name} Privacy and Terms pages have every section, point, link and fact of the English`, () => {
    assert.deepEqual(outline(text), outline(en));
    assert.deepEqual(markup(text.updated), markup(en.updated));
    assert.ok(text.translationNote);
  });
}
