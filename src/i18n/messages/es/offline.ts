import type { Messages } from "@/i18n/messages/en";
import type { Translation } from "@/i18n/translate";

const offline: Translation<Messages["offline"]> = {
  title: "Tus viajes, sin conexión",
  intro: "Estás sin conexión. Esta es la copia de tus viajes actuales y próximos guardada en este dispositivo. No se puede cambiar hasta que vuelvas a tener conexión.",
  saved: "Guardado {time}",
  back: "Todos los viajes",
  stays: "Alojamientos",
  documents: "Documentos",
  travelers: "Viajeros",
  nothing: "No hay viajes guardados en este dispositivo.",
  none: "No hay documentos guardados.",
  retry: "Reintentar",
  confirmation: "Confirmación: {code}",
  seats: "Asientos: {seats}",
  arrives: "llega a las {time}",
  checkIn: "Entrada: {name}",
  checkOut: "Salida: {name}",
  allDay: "Todo el día",
};

export default offline;
