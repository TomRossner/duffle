import type { Messages } from "@/i18n/messages/en";
import type { Translation } from "@/i18n/translate";

const transport: Translation<Messages["transport"]> = {
  modes: {
    TRAIN: "Tren",
    BUS: "Autobús",
    FERRY: "Ferri",
    CAR: "Coche de alquiler",
    OTHER: "Otro",
  },
  form: {
    mode: "Tipo",
    operator: "Operador",
    company: "Empresa de alquiler",
    number: "Número",
    carClass: "Coche o categoría",
    from: "Desde",
    to: "Hasta",
    pickUp: "Recogida",
    dropOff: "Devolución",
    departs: "Salida",
    arrives: "Llegada",
    pickUpTime: "Hora de recogida",
    dropOffTime: "Hora de devolución",
    confirmation: "Confirmación",
    seats: "Asientos (opcional)",
    travelers: "Viajeros",
    drivers: "Conductores",
    notes: "Notas",
    save: "Guardar",
  },
  placeholders: {
    operator: {
      TRAIN: "Renfe",
      BUS: "ALSA",
      FERRY: "Baleària",
      CAR: "Hertz",
      OTHER: "Empresa",
    },
    number: {
      TRAIN: "AVE 3071",
      BUS: "N123",
      FERRY: "Salida 7",
      CAR: "SUV compacto",
      OTHER: "Número",
    },
    from: {
      TRAIN: "Madrid Atocha",
      BUS: "Estación de autobuses",
      FERRY: "Puerto de salida",
      CAR: "Mostrador de recogida",
      OTHER: "Desde dónde sale",
    },
    to: {
      TRAIN: "Barcelona Sants",
      BUS: "Parada de autobús",
      FERRY: "Puerto de llegada",
      CAR: "Mostrador de devolución",
      OTHER: "A dónde va",
    },
    seats: "Coche 7, 42 y 43",
  },
  details: {
    seats: "Asientos",
    route: "Ruta",
    pickUpDropOff: "Recogida y devolución",
    cost: "Coste",
  },
  errors: {
    mode: "Elige un tipo de transporte.",
    times: "Añade la hora de salida y la de llegada.",
    from: "Añade desde dónde sale.",
    notFound: "Esa reserva ya no está en el viaje.",
  },
};

export default transport;
