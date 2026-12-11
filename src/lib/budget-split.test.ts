import assert from "node:assert/strict";
import test from "node:test";
import { checkSplit, splitRow } from "./budget-split.ts";

const members = ["a", "b", "c"];

test("splitRow shares evenly between everyone when the split names no one", () => {
  assert.deepEqual(splitRow(100, 100, { type: "EQUAL", shares: [] }, members), {
    shares: [
      { userId: "a", amount: 33.34 },
      { userId: "b", amount: 33.33 },
      { userId: "c", amount: 33.33 },
    ],
  });
});

test("splitRow shares evenly between the travelers named, skipping anyone who left", () => {
  const split = { type: "EQUAL" as const, shares: [{ userId: "a" }, { userId: "gone" }, { userId: "c" }] };
  assert.deepEqual(splitRow(50, 50, split, members), {
    shares: [
      { userId: "a", amount: 25 },
      { userId: "c", amount: 25 },
    ],
  });
  assert.deepEqual(splitRow(50, 50, { type: "EQUAL", shares: [{ userId: "gone" }] }, members), { problem: "splitPeople" });
});

test("splitRow follows percents and adds up to the row", () => {
  const split = { type: "PERCENT" as const, shares: [{ userId: "a", percent: 60 }, { userId: "b", percent: 40 }] };
  assert.deepEqual(splitRow(99.99, 99.99, split, members), {
    shares: [
      { userId: "a", amount: 59.99 },
      { userId: "b", amount: 40 },
    ],
  });
  // Someone with a percent left the trip, so the rest no longer add up to 100.
  assert.deepEqual(splitRow(100, 100, split, ["a", "c"]), { problem: "percentSum" });
});

test("splitRow scales exact shares typed in another currency into the table's", () => {
  // Typed as 100 EUR, held as 110 USD in the table.
  const split = { type: "EXACT" as const, shares: [{ userId: "a", amount: 70 }, { userId: "b", amount: 30 }] };
  assert.deepEqual(splitRow(110, 100, split, members), {
    shares: [
      { userId: "a", amount: 77 },
      { userId: "b", amount: 33 },
    ],
  });
  assert.deepEqual(splitRow(110, 90, split, members), { problem: "exactSum" });
});

test("checkSplit checks sums when a split is saved", () => {
  assert.equal(checkSplit({ type: "EQUAL", shares: [] }), null);
  assert.equal(checkSplit({ type: "PERCENT", shares: [] }), "splitPeople");
  assert.equal(checkSplit({ type: "PERCENT", shares: [{ userId: "a", percent: 33.33 }, { userId: "b", percent: 66.67 }] }), null);
  assert.equal(checkSplit({ type: "PERCENT", shares: [{ userId: "a", percent: 50 }] }), "percentSum");
  assert.equal(checkSplit({ type: "EXACT", shares: [{ userId: "a", amount: 10.1 }, { userId: "b", amount: 0.2 }] }, 10.3), null);
  assert.equal(checkSplit({ type: "EXACT", shares: [{ userId: "a", amount: 10 }] }, 10.3), "exactSum");
});
