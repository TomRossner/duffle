import type { Messages } from "@/i18n/messages/en";
import type { Translation } from "@/i18n/translate";

const today: Translation<Messages["today"]> = {
  title: "Hoy",
  dayOf: "Día {day} de {total}",
  next: "Lo próximo: {title} a las {time}, en {wait}",
  free: "Nada planeado para hoy. Disfruta del día libre.",
  allDay: "Todo el día",
  now: "Ahora",
  tonight: "Esta noche",
  nextFlight: "Tu próximo vuelo",
  departsIn: "Sale en {wait}",
  checkInOpen: "la facturación online suele estar abierta ya",
  checkInSoon: "la facturación online suele abrir en {wait}",
  checkIn: "Entrada en {name}",
  checkOut: "Salida de {name}",
  airport: "Aeropuerto {code}",
};

export default today;
