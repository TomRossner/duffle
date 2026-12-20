/**
 * Airlines' own websites, for their logos next to planned flights. Keyed by IATA code, with the names
 * a plan may use for them. A flight is matched by its flight number first, then by name.
 */
const AIRLINES: [code: string, host: string, ...names: string[]][] = [
  ["LY", "elal.com", "El Al", "ElAl"],
  ["6H", "israir.co.il", "Israir"],
  ["IZ", "arkia.com", "Arkia"],
  ["U2", "easyjet.com", "easyJet"],
  ["FR", "ryanair.com", "Ryanair"],
  ["W6", "wizzair.com", "Wizz Air", "Wizz"],
  ["LH", "lufthansa.com", "Lufthansa"],
  ["LX", "swiss.com", "SWISS", "Swiss International"],
  ["OS", "austrian.com", "Austrian"],
  ["SN", "brusselsairlines.com", "Brussels Airlines"],
  ["AF", "airfrance.com", "Air France"],
  ["KL", "klm.com", "KLM"],
  ["BA", "britishairways.com", "British Airways"],
  ["IB", "iberia.com", "Iberia"],
  ["VY", "vueling.com", "Vueling"],
  ["AZ", "ita-airways.com", "ITA Airways", "ITA"],
  ["TK", "turkishairlines.com", "Turkish Airlines"],
  ["PC", "flypgs.com", "Pegasus"],
  ["A3", "aegeanairlines.com", "Aegean"],
  ["LO", "lot.com", "LOT"],
  ["FB", "air.bg", "Bulgaria Air"],
  ["RO", "tarom.ro", "TAROM"],
  ["EW", "eurowings.com", "Eurowings"],
  ["DE", "condor.com", "Condor"],
  ["TP", "flytap.com", "TAP Air Portugal", "TAP"],
  ["SK", "flysas.com", "SAS", "Scandinavian Airlines"],
  ["AY", "finnair.com", "Finnair"],
  ["EI", "aerlingus.com", "Aer Lingus"],
  ["DY", "norwegian.com", "Norwegian"],
  ["HV", "transavia.com", "Transavia"],
  ["BT", "airbaltic.com", "airBaltic"],
  ["JU", "airserbia.com", "Air Serbia"],
  ["UA", "united.com", "United Airlines", "United"],
  ["DL", "delta.com", "Delta"],
  ["AA", "aa.com", "American Airlines"],
  ["AC", "aircanada.com", "Air Canada"],
  ["EK", "emirates.com", "Emirates"],
  ["QR", "qatarairways.com", "Qatar Airways"],
  ["EY", "etihad.com", "Etihad"],
  ["FZ", "flydubai.com", "flydubai"],
  ["G9", "airarabia.com", "Air Arabia"],
  ["ET", "ethiopianairlines.com", "Ethiopian"],
  ["MS", "egyptair.com", "EgyptAir"],
  ["SQ", "singaporeair.com", "Singapore Airlines"],
  ["CX", "cathaypacific.com", "Cathay Pacific"],
  ["NH", "ana.co.jp", "ANA", "All Nippon"],
  ["JL", "jal.com", "Japan Airlines", "JAL"],
  ["TG", "thaiairways.com", "Thai Airways"],
  ["AI", "airindia.com", "Air India"],
];

const byCode = new Map(AIRLINES.map(([code, host]) => [code, host]));
const words = (text: string) => ` ${text.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim()} `;

/** The airline's website for a planned flight, from its flight number ("LY345") or its name, or null. */
export function airlineHost(flight: { flightNumber?: string | null; provider?: string; title?: string }) {
  const code = flight.flightNumber?.replace(/\s+/g, "").toUpperCase().match(/^([A-Z0-9]{2})\d{1,4}[A-Z]?$/)?.[1];
  if (code && byCode.has(code)) return byCode.get(code)!;
  for (const text of [flight.provider, flight.title]) {
    if (!text) continue;
    const haystack = words(text);
    const exact = ` ${text.replace(/[^A-Za-z0-9]+/g, " ").trim()} `;
    for (const [, host, ...names] of AIRLINES) {
      // A short all-caps name (TAP, LOT, SAS) counts only in capitals, so "tap to compare" isn't TAP.
      const found = names.some((name) => (/^[A-Z]{2,4}$/.test(name) ? exact.includes(` ${name} `) : haystack.includes(words(name))));
      if (found) return host;
    }
  }
  return null;
}
