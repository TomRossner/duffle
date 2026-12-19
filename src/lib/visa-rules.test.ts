import assert from "node:assert/strict";
import { test } from "node:test";
import { easiest, readRequirement } from "./visa-rules.ts";

test("reads the short codes", () => {
  assert.deepEqual(readRequirement("90"), { kind: "free", days: 90 });
  assert.deepEqual(readRequirement("ev"), { kind: "evisa" });
  assert.equal(readRequirement("??"), null);
});

test("picks the passport that makes entry easiest", () => {
  const options = [
    { passport: "IL", requirement: readRequirement("ev") },
    { passport: "DE", requirement: readRequirement("30") },
    { passport: "FR", requirement: readRequirement("90") },
    { passport: "XX", requirement: null },
  ];
  assert.equal(easiest(options)?.passport, "FR");
  assert.equal(easiest([{ passport: "XX", requirement: null }]), null);
});
