import type { Messages } from "@/i18n/messages/en";
import type { Translation } from "@/i18n/translate";

const share: Translation<Messages["share"]> = {
  dialog: {
    title: "Enlace para la familia",
    description: "Una página de solo lectura con la ruta, vuelos, trenes, alojamientos y los planes de cada día. Sin dinero, documentos, notas ni números de confirmación.",
    turnOn: "Crear enlace para la familia",
    copy: "Copiar enlace",
    reset: "Enlace nuevo",
    turnOff: "Desactivar",
    resetHint: "Un enlace nuevo deja de hacer funcionar el anterior.",
  },
  readOnly: "Solo lectura. Compartido por los viajeros desde Packstork.",
  travelers: "Viajeros: {names}",
  route: "Ruta",
  bookings: "Vuelos y alojamientos",
  days: "Día a día",
  dayNumber: "Día {number}",
  free: "Aún no hay nada planeado.",
  day: {
    flight: "Vuelo {from} → {to}",
    flightDetail: "{number} · aterriza a las {arrive}",
    transport: "{name}: {from} → {to}",
    arrives: "Llega a las {arrive}",
    checkIn: "Entrada: {name}",
    checkOut: "Salida: {name}",
  },
  footer: "Las horas son locales de donde están los viajeros.",
  errors: {
    admin: "Solo los administradores del viaje pueden cambiar el enlace para la familia.",
  },
};

export default share;
