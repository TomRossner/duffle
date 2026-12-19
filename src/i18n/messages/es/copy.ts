import type { Messages } from "@/i18n/messages/en";
import type { Translation } from "@/i18n/translate";

const copy: Translation<Messages["copy"]> = {
  trigger: "Copiar",
  useAsTemplate: "Usar como plantilla",
  title: "Copiar {name}",
  description: "Un viaje nuevo como este ({dates}), en otras fechas. Serás su único viajero hasta que invites a otros.",
  name: "Nombre del viaje nuevo",
  defaultName: "{name} (copia)",
  startDate: "Nueva fecha de inicio",
  bring: "Qué copiar",
  submit: "Crear la copia",
  left: "Los gastos, documentos, números de confirmación, asientos y casillas marcadas se quedan en el original.",
  parts: {
    plans: {
      title: "Lugares y planes",
      hint: "Destinos, actividades y planes del día, movidos a las nuevas fechas.",
    },
    bookings: {
      title: "Reservas",
      hint: "Vuelos, trenes y alojamientos, sin números de confirmación ni asientos.",
    },
    todos: {
      title: "Tareas",
      hint: "La lista de tareas y sus recordatorios, todas sin marcar.",
    },
    packing: {
      title: "Lista de equipaje compartida",
      hint: "Lo que todos deben llevar.",
    },
    budget: {
      title: "Presupuesto",
      hint: "Las hojas de presupuesto y sus filas, sin pagos.",
    },
  },
  template: {
    title: "Empezar desde un viaje anterior",
    hint: "Copia un viaje que ya planeaste, con sus lugares, planes y listas, a nuevas fechas.",
  },
  errors: {
    name: "Ponle nombre al viaje nuevo.",
    date: "Elige la nueva fecha de inicio.",
  },
};

export default copy;
