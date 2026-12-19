import type { Messages } from "@/i18n/messages/en";
import type { Translation } from "@/i18n/translate";

const entry: Translation<Messages["entry"]> = {
  title: "Entrada y visados",
  hint: "Lo que cada país del viaje pide al pasaporte de cada viajero.",
  you: "Tú",
  kinds: {
    home: "País de origen",
    free: "Sin visado",
    freeDays: {
      one: "Sin visado, {count} día",
      other: "Sin visado, {count} días",
    },
    eta: "Necesita ETA en línea",
    arrival: "Visado a la llegada",
    evisa: "Necesita e-visa",
    visa: "Necesita visado",
    refused: "Entrada denegada",
  },
  unknown: "Sin datos",
  noPassport: "Pasaporte sin indicar",
  withPassport: "con pasaporte de {country}",
  expiry: {
    expired: "Tu pasaporte caduca el {date}, antes de que acabe el viaje. Renuévalo antes de salir.",
    soon: "Tu pasaporte caduca el {date}. Muchos países piden 6 meses de validez al salir, así que compruébalo antes del viaje.",
  },
  official: "Consultar las normas oficiales",
  addPassport: "Añadir tu pasaporte",
  confirmPassport: "Confirmar tu pasaporte",
  disclaimer: "Las normas cambian; compruébalas antes de reservar.",
  passports: {
    title: "Pasaportes",
    hint: "Los países de los pasaportes que tienes. Los viajes los usan para mostrar lo que pide cada país.",
    save: "Guardar pasaportes",
    saved: "Guardado.",
  },
};

export default entry;
