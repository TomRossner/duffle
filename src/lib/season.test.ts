import assert from "node:assert/strict";
import test from "node:test";
import { seasonFor, seasonToday, tripSeason } from "./season.ts";

const day = (iso: string) => new Date(`${iso}T00:00:00Z`);

test("seasonFor follows the northern calendar by default", () => {
  assert.equal(seasonFor(day("2026-01-10")), "winter");
  assert.equal(seasonFor(day("2026-04-10")), "spring");
  assert.equal(seasonFor(day("2026-07-10")), "summer");
  assert.equal(seasonFor(day("2026-10-10")), "autumn");
  assert.equal(seasonFor(day("2026-12-01")), "winter");
});

test("seasonFor flips in the south and stays summer in the tropics", () => {
  assert.equal(seasonFor(day("2026-07-10"), "south"), "winter");
  assert.equal(seasonFor(day("2026-01-10"), "south"), "summer");
  assert.equal(seasonFor(day("2026-01-10"), "tropics"), "summer");
});

test("tripSeason uses the middle of the trip and its destinations' latitude", () => {
  const alps = { startDate: day("2026-12-20"), endDate: day("2026-12-27"), destinations: [{ lat: 47.1 }] };
  assert.equal(tripSeason(alps), "winter");
  const sydney = { startDate: day("2026-07-01"), endDate: day("2026-07-14"), destinations: [{ lat: -33.9 }] };
  assert.equal(tripSeason(sydney), "winter");
  const bali = { startDate: day("2026-12-20"), endDate: day("2026-12-30"), destinations: [{ lat: -8.4 }] };
  assert.equal(tripSeason(bali), "summer");
  // Spans May into June: the middle falls in June.
  const long = { startDate: day("2026-05-20"), endDate: day("2026-06-20"), destinations: [] };
  assert.equal(tripSeason(long), "summer");
});

test("tripSeason falls back to the trip's countries", () => {
  assert.equal(tripSeason({ startDate: day("2026-07-01"), endDate: day("2026-07-05"), countries: ["NZ"] }), "winter");
  assert.equal(tripSeason({ startDate: day("2026-01-01"), endDate: day("2026-01-05"), countries: ["TH", "VN"] }), "summer");
  assert.equal(tripSeason({ startDate: day("2026-04-01"), endDate: day("2026-04-05"), countries: ["FR"] }), "spring");
});

test("seasonToday uses the person's country", () => {
  assert.equal(seasonToday("AU", day("2026-11-28")), "spring");
  assert.equal(seasonToday(null, day("2026-11-28")), "autumn");
});

test("a chosen banner wins over the trip's dates and places", () => {
  const july = { startDate: new Date("2026-07-01T00:00:00Z"), endDate: new Date("2026-07-05T00:00:00Z") };
  assert.equal(tripSeason({ ...july, banner: "winter" }), "winter");
  assert.equal(tripSeason({ ...july, banner: null }), "summer");
  assert.equal(tripSeason({ ...july, banner: "bogus" }), "summer");
});
