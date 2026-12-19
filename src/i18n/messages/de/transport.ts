import type { Messages } from "@/i18n/messages/en";
import type { Translation } from "@/i18n/translate";

const transport: Translation<Messages["transport"]> = {
  modes: {
    TRAIN: "Zug",
    BUS: "Bus",
    FERRY: "Fähre",
    CAR: "Mietwagen",
    OTHER: "Sonstiges",
  },
  form: {
    mode: "Art",
    operator: "Betreiber",
    company: "Vermieter",
    number: "Nummer",
    carClass: "Auto oder Klasse",
    from: "Von",
    to: "Nach",
    pickUp: "Abholung",
    dropOff: "Rückgabe",
    departs: "Abfahrt",
    arrives: "Ankunft",
    pickUpTime: "Abholzeit",
    dropOffTime: "Rückgabezeit",
    confirmation: "Buchungsnummer",
    seats: "Sitzplätze (optional)",
    travelers: "Reisende",
    drivers: "Fahrer",
    notes: "Notizen",
    save: "Speichern",
  },
  placeholders: {
    operator: {
      TRAIN: "Deutsche Bahn",
      BUS: "FlixBus",
      FERRY: "Moby Lines",
      CAR: "Sixt",
      OTHER: "Unternehmen",
    },
    number: {
      TRAIN: "ICE 597",
      BUS: "N123",
      FERRY: "Fahrt 7",
      CAR: "Kompakt-SUV",
      OTHER: "Nummer",
    },
    from: {
      TRAIN: "Berlin Hbf",
      BUS: "Busbahnhof",
      FERRY: "Abfahrtshafen",
      CAR: "Abholschalter",
      OTHER: "Wo es losgeht",
    },
    to: {
      TRAIN: "München Hbf",
      BUS: "Bushaltestelle",
      FERRY: "Ankunftshafen",
      CAR: "Rückgabeschalter",
      OTHER: "Wohin es geht",
    },
    seats: "Wagen 7, 42 und 43",
  },
  details: {
    seats: "Sitzplätze",
    route: "Strecke",
    pickUpDropOff: "Abholung und Rückgabe",
    cost: "Kosten",
  },
  errors: {
    mode: "Wähle eine Verkehrsart.",
    times: "Gib Abfahrts- und Ankunftszeit an.",
    from: "Gib an, wo es losgeht.",
    notFound: "Diese Buchung ist nicht mehr in der Reise.",
  },
};

export default transport;
