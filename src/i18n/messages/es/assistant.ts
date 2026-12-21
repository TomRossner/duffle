import type { Messages } from "@/i18n/messages/en";
import type { Translation } from "@/i18n/translate";

const assistant: Translation<Messages["assistant"]> = {
  title: "Pregunta a Packstork",
  description: "Pide cambios para este viaje. Packstork te los sugiere y nada cambia hasta que los añades.",
  missing: {
    title: "Lo que falta",
    none: "No falta nada evidente.",
    nights: "No hay alojamiento para las noches del {range}.",
    fromAirport: "No hay nada previsto para salir del aeropuerto {airport} cuando aterrice el {flight} el {date}.",
    toAirport: "No hay nada previsto para llegar al aeropuerto {airport} para el {flight} del {date}.",
    unbooked: {
      one: "{count} idea aún sin reservar, y faltan {days} días para el viaje.",
      other: "{count} ideas aún sin reservar, y faltan {days} días para el viaje.",
    },
    insurance: "El viaje aún no tiene seguro de viaje.",
    ask: "Pedir a Packstork que lo complete",
    askText: "¿Qué nos falta? Sugiere cómo cubrir lo que falta.",
  },
  ask: {
    label: "¿Qué necesitas?",
    placeholder: "Busca un alojamiento más barato para las tres últimas noches",
    examples: "Por ejemplo",
    example1: "Busca un alojamiento más barato para las tres últimas noches",
    example2: "Añade una excursión de un día en un día libre",
    example3: "¿Cómo llegamos del aeropuerto al alojamiento?",
    example4: "Lluvia el jueves: ¿qué podemos hacer bajo techo?",
    submit: "Preguntar",
    sending: "Preguntando…",
    notConfigured: "El asistente necesita la conexión con la IA, y no está configurada en este servidor.",
    privacy: "Packstork envía a la IA los lugares, las fechas y las reservas del viaje, sin el nombre ni el correo de nadie.",
  },
  requests: {
    title: "Sugerencias",
  },
  status: {
    thinking: "Leyendo el viaje…",
    searching: "Buscando: {query}",
    writing: "Escribiendo las sugerencias…",
    failed: "Packstork no pudo responder esta vez. Vuelve a preguntar.",
    stale: "Tardó demasiado y se detuvo. Vuelve a preguntar.",
    discarded: "Descartada",
  },
  ops: {
    addStay: "Alojamiento",
    addFlight: "Vuelo",
    addTransport: "Desplazamientos",
    addActivity: "Actividad",
    addTask: "Pendiente",
    addBudgetRow: "Presupuesto",
    added: "Añadido",
    notBooked: "Añadido como aún sin reservar",
    due: {
      one: "Para {count} día antes del viaje",
      other: "Para {count} días antes del viaje",
    },
    dueFirstDay: "Para el primer día del viaje",
    forEveryone: "Para todos",
    open: "Abrir",
  },
  actions: {
    add: {
      one: "Añadir {count} cambio al viaje",
      other: "Añadir {count} cambios al viaje",
    },
    dismiss: "Descartar",
    adviceOnly: "No hay cambios que añadir: esta respuesta es solo un consejo.",
  },
  errors: {
    empty: "Primero escribe lo que necesitas.",
    limit: "Ya usaste las {count} ejecuciones de hoy del planificador y el asistente. Vuelve a intentarlo mañana.",
    busy: "Packstork aún está respondiendo la última pregunta de este viaje. Vuelve a intentarlo en un minuto.",
    notFound: "Esa sugerencia ya no existe.",
    notReady: "Esta sugerencia aún no está lista.",
    nothingChosen: "Elige al menos un cambio para añadir.",
    applyFailed: "No se pudieron añadir esos cambios. No se cambió nada.",
    generic: "Algo salió mal. Vuelve a intentarlo.",
  },
};

export default assistant;
