import assert from "node:assert/strict";
import test from "node:test";
import { isolateName } from "./bidi.ts";

test("names that mix directions, or start or end without a letter, are isolated", () => {
  for (const name of ["תיק גב - 24L", "Osprey תיק", "2 תיקים", "Backpack (blue)", "חולצה (כחולה)", "24L"]) {
    assert.equal(isolateName(name), `\u2068${name}\u2069`);
  }
});

test("other names are left alone", () => {
  for (const name of ["מזוודה", "תיק גב", "Tom Rossner", "T-shirt", "Рюкзак", "A", "ג"]) {
    assert.equal(isolateName(name), name);
  }
});
