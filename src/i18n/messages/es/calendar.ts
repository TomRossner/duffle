import type { Messages } from "@/i18n/messages/en";
import type { Translation } from "@/i18n/translate";

const calendar: Translation<Messages["calendar"]> = {
  feed: {
    name: "Viajes en Packstork",
    flight: "{flight}: {from} → {to}",
    transport: "{name}: {from} → {to}",
    airport: "Aeropuerto {code}",
    arrives: "Llega a {place} a las {time}, hora local",
    seats: "Asientos: {seats}",
    confirmation: "Confirmación: {code}",
    checkIn: "Entrada: {name}",
    checkOut: "Salida: {name}",
  },
  profile: {
    title: "Calendario sincronizado",
    hint: "Ve tus vuelos, trenes, alojamientos y planes en Google, Apple u Outlook Calendar. Los cambios en Packstork aparecen allí solos.",
    turnOn: "Activar el calendario",
    copy: "Copiar la dirección del calendario",
    google: "Google Calendar",
    apple: "Apple Calendar",
    outlook: "Outlook",
    private: "Quien tenga esta dirección puede ver los planes de tus viajes. Guárdala para ti; si se filtra, crea una nueva.",
    reset: "Crear una dirección nueva",
    turnOff: "Desactivar",
  },
};

export default calendar;
