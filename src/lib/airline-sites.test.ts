import assert from "node:assert/strict";
import test from "node:test";
import { airlineHost } from "./airline-sites.ts";

test("a planned flight finds its airline's site by flight number, then by name", () => {
  assert.equal(airlineHost({ flightNumber: "LY 345", provider: "Google Flights" }), "elal.com");
  assert.equal(airlineHost({ provider: "easyJet", title: "Direct flight Tel Aviv → Geneva" }), "easyjet.com");
  assert.equal(airlineHost({ provider: "Google Flights", title: "Wizz Air Tel Aviv → Sofia" }), "wizzair.com");
  // A short all-caps name counts only in capitals.
  assert.equal(airlineHost({ provider: "TAP", title: "Lisbon → Tel Aviv" }), "flytap.com");
  assert.equal(airlineHost({ provider: "Google Flights", title: "Direct flight, tap to compare" }), null);
  assert.equal(airlineHost({ provider: "Skyscanner", title: "Cheapest flight to Geneva" }), null);
});
