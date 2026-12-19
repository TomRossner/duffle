// Builds the entry requirements behind a trip's visa notes: for every passport, what each country asks of it.
//
//   curl -L -o passport-index-tidy-iso2.csv https://raw.githubusercontent.com/ilyankou/passport-index-dataset/master/passport-index-tidy-iso2.csv
//   node scripts/build-visa-data.mjs passport-index-tidy-iso2.csv
//
// Data: Passport Index dataset by Ilya Ilyankou (MIT License). Rules change, so the app always links to an
// official source to check.
import { readFileSync, writeFileSync } from "node:fs";

const [csvPath] = process.argv.slice(2);
if (!csvPath) {
  console.error("Usage: node scripts/build-visa-data.mjs <passport-index-tidy-iso2.csv>");
  process.exit(1);
}

// Short codes keep the bundled file small: a number is days without a visa.
const CODES = {
  "visa free": "vf",
  "visa on arrival": "oa",
  "e-visa": "ev",
  eta: "et",
  "visa required": "vr",
  "no admission": "na",
  "-1": "-",
};

const lines = readFileSync(csvPath, "utf8").split(/\r?\n/).slice(1).filter(Boolean);
const table = new Map();
const destinations = new Set();
for (const line of lines) {
  const [passport, destination, requirement] = line.split(",").map((cell) => cell.trim());
  if (!/^[A-Z]{2}$/.test(passport) || !/^[A-Z]{2}$/.test(destination)) continue;
  const code = /^\d+$/.test(requirement) ? requirement : CODES[requirement.toLowerCase()];
  if (!code) throw new Error(`Unknown requirement "${requirement}" (${passport} → ${destination})`);
  if (!table.has(passport)) table.set(passport, new Map());
  table.get(passport).set(destination, code);
  destinations.add(destination);
}

const countries = [...destinations].sort();
const rows = Object.fromEntries(
  [...table.keys()].sort().map((passport) => [passport, countries.map((country) => table.get(passport).get(country) ?? "").join(" ")]),
);
writeFileSync("src/lib/visa-data.json", JSON.stringify({ countries, rows }));
console.log(`${table.size} passports × ${countries.length} countries`);
