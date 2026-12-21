import type { Messages } from "@/i18n/messages/en";
import type { Translation } from "@/i18n/translate";

const todos: Translation<Messages["todos"]> = {
  head: {
    title: "Pendientes",
    intro: "Lo que hay que resolver antes de salir, con un recordatorio cuando toca.",
    reminderHint: "Los recordatorios llegan a las 9:00 de tu hora, en la campana y como notificación push donde estén activadas. Marcarlo como hecho los detiene.",
    progress: "{done} de {total} hechos",
  },
  add: "Añadir pendiente",
  addDescription: "Todos en el viaje lo ven. Elige quién lo hace y cuándo recibe el recordatorio.",
  editTitle: "Editar {name}",
  editDescription: "Los cambios se aplican para todos en el viaje.",
  confirmDelete: "¿Seguro que quieres eliminar \"{name}\"?",
  empty: {
    title: "Nada pendiente todavía",
    body: "Añade cosas como configurar la eSIM, contratar el seguro de viaje o reservar el traslado al aeropuerto, y Packstork avisa a quien tenga que hacerlas.",
  },
  fields: {
    title: "Pendiente",
    titlePlaceholder: "Configurar la eSIM",
    note: "Nota",
    notePlaceholder: "Detalles opcionales o un enlace",
    who: "Quién lo hace",
    everyone: "Todos, cada uno el suyo",
    due: "Vence",
    none: "Sin fecha límite",
    onTheDay: "El primer día del viaje",
    daysBefore: {
      one: "{count} día antes del viaje",
      other: "{count} días antes del viaje",
    },
    alsoRemind: "Recordar también",
    early: {
      week: "1 semana antes",
      twoWeeks: "2 semanas antes",
      month: "1 mes antes",
    },
    dayOne: "Insistir el primer día del viaje si aún no está hecho",
    alsoRemindHint: "Los recordatorios previos se cuentan desde la fecha límite.",
    alsoRemindNeedsDue: "Elige una fecha límite para añadir recordatorios.",
  },
  sections: {
    open: "Por hacer",
    done: "Hecho",
  },
  who: {
    everyone: "Todos",
    unassigned: "Sin asignar",
    you: "Tú",
  },
  status: {
    overdue: "Vencido desde el {date}",
    today: "Vence hoy",
    upcoming: "Vence el {date}",
    none: "Sin fecha límite",
  },
  when: {
    zero: "el primer día",
    one: "{count} día antes",
    other: "{count} días antes",
  },
  extraReminders: {
    one: "+{count} recordatorio",
    other: "+{count} recordatorios",
  },
  mark: "Marcar {name} como hecho",
  travelersDone: "{count} de {total} viajeros lo han hecho",
  onlyAssignee: "Solo {name} puede marcarlo.",
  home: {
    title: "Vence pronto",
    seeAll: "Ver pendientes",
    empty: "La lista está vacía. Añade lo que haya que resolver antes del viaje.",
    add: "Añadir pendientes",
    allDone: "Todo listo. No te queda nada por hacer.",
    more: {
      one: "{count} pendiente más",
      other: "{count} pendientes más",
    },
  },
  errors: {
    title: "Escribe qué hay que hacer.",
    daysBefore: "Elige cuándo recordar, hasta 90 días antes del viaje.",
    who: "Elige a alguien del viaje.",
    notFound: "Ese pendiente no es de este viaje.",
    notYours: "Solo la persona a la que se asignó puede marcarlo.",
  },
};

export default todos;
