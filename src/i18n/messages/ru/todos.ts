import type { Messages } from "@/i18n/messages/en";
import type { Translation } from "@/i18n/translate";

const todos: Translation<Messages["todos"]> = {
  head: {
    title: "Дела",
    intro: "Что нужно успеть до отъезда, с напоминанием в нужный день.",
    reminderHint: "Напоминания приходят в 9:00 по вашему времени, в колокольчике и push-уведомлением, где они включены. Отметка о выполнении их останавливает.",
    progress: "Сделано {done} из {total}",
  },
  add: "Добавить дело",
  addDescription: "Его видят все участники поездки. Выберите, кто его делает и когда напомнить.",
  editTitle: "Изменить «{name}»",
  editDescription: "Изменения увидят все участники поездки.",
  confirmDelete: "Точно удалить «{name}»?",
  empty: {
    title: "Дел пока нет",
    body: "Добавьте, например, настройку eSIM, покупку страховки или заказ трансфера из аэропорта, и Packstork напомнит тем, кто должен это сделать.",
  },
  fields: {
    title: "Дело",
    titlePlaceholder: "Настроить eSIM",
    note: "Заметка",
    notePlaceholder: "Подробности или ссылка, по желанию",
    who: "Кто делает",
    everyone: "Все, каждый сам",
    due: "Срок",
    none: "Без срока",
    onTheDay: "В первый день поездки",
    daysBefore: {
      one: "За {count} день до поездки",
      few: "За {count} дня до поездки",
      many: "За {count} дней до поездки",
      other: "За {count} дня до поездки",
    },
    alsoRemind: "Напомнить ещё",
    early: {
      week: "За неделю до срока",
      twoWeeks: "За 2 недели до срока",
      month: "За месяц до срока",
    },
    dayOne: "Напомнить в первый день поездки, если ещё не сделано",
    alsoRemindHint: "Ранние напоминания отсчитываются от срока.",
    alsoRemindNeedsDue: "Укажите срок, чтобы добавить напоминания.",
  },
  sections: {
    open: "Сделать",
    done: "Готово",
  },
  who: {
    everyone: "Все",
    unassigned: "Не назначено",
    you: "Вы",
  },
  status: {
    overdue: "Просрочено с {date}",
    today: "Срок сегодня",
    upcoming: "Срок {date}",
    none: "Без срока",
  },
  when: {
    zero: "в первый день",
    one: "за {count} день",
    few: "за {count} дня",
    many: "за {count} дней",
    other: "за {count} дня",
  },
  extraReminders: {
    one: "+{count} напоминание",
    few: "+{count} напоминания",
    many: "+{count} напоминаний",
    other: "+{count} напоминания",
  },
  mark: "Отметить «{name}» как сделанное",
  travelersDone: "Сделали {count} из {total}",
  onlyAssignee: "Отметить может только {name}.",
  home: {
    title: "Скоро срок",
    seeAll: "Все дела",
    empty: "Список пуст. Добавьте, что нужно успеть до поездки.",
    add: "Добавить дела",
    allDone: "Всё готово. Вам больше ничего не нужно делать.",
    more: {
      one: "Ещё {count} дело",
      few: "Ещё {count} дела",
      many: "Ещё {count} дел",
      other: "Ещё {count} дела",
    },
  },
  errors: {
    title: "Напишите, что нужно сделать.",
    daysBefore: "Выберите, когда напомнить, не раньше чем за 90 дней до поездки.",
    who: "Выберите участника поездки.",
    notFound: "Этого дела нет в этой поездке.",
    notYours: "Отметить может только тот, кому поручено.",
  },
};

export default todos;
