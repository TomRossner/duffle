import type { Messages } from "@/i18n/messages/en";
import type { Translation } from "@/i18n/translate";

const notifications: Translation<Messages["notifications"]> = {
  someone: "Участник",
  someoneLower: "участнику",
  theTrip: "поездке",
  joined: {
    title: "Новый участник",
    body: "{name} присоединяется к поездке «{trip}».",
  },
  invited: {
    title: "Приглашение в поездку",
    body: "Вас пригласили в поездку «{trip}».",
  },
  plannedAdded: {
    title: "Добавлен плановый расход",
    body: "{name}: добавлено «{item}».",
  },
  budgetRowAdded: {
    title: "Добавлен плановый расход",
    body: "{name}: добавлено «{item}» из таблицы бюджета.",
  },
  budgetImported: {
    title: "Таблица бюджета импортирована",
    body: {
      one: "{name}: импортирована {count} таблица бюджета.",
      few: "{name}: импортировано {count} таблицы бюджета.",
      many: "{name}: импортировано {count} таблиц бюджета.",
      other: "{name}: импортировано {count} таблицы бюджета.",
    },
  },
  documentAdded: {
    title: "Добавлен документ",
    body: "{name}: добавлено «{item}».",
  },
  documentUpdated: {
    title: "Документ изменён",
    body: "{name}: изменено «{item}».",
  },
  documentRemoved: {
    title: "Документ удалён",
    body: "{name}: удалено «{item}».",
  },
  expenseAdded: {
    title: "Добавлен расход",
    body: "{name}: добавлено «{item}».",
  },
  expenseUpdated: {
    title: "Расход изменён",
    body: "{name}: изменено «{item}».",
  },
  expenseRemoved: {
    title: "Расход удалён",
    body: "{name}: удалено «{item}».",
  },
  expensePaid: {
    title: "Расход оплачен",
    body: "{name}: «{item}» отмечено как оплаченное.",
  },
  expenseUnpaid: {
    title: "Расход не оплачен",
    body: "{name}: «{item}» отмечено как неоплаченное.",
  },
  settlement: {
    title: "Платёж записан",
    body: "{name} → {to}: платёж записан.",
  },
  insuranceAdded: {
    title: "Добавлена страховка",
    body: "{name}: добавлено «{item}».",
  },
  insuranceUpdated: {
    title: "Страховка изменена",
    body: "{name}: изменено «{item}».",
  },
  insuranceRemoved: {
    title: "Страховка удалена",
    body: "{name}: удалено «{item}».",
  },
  transportAdded: {
    title: "Транспорт добавлен",
    body: "{name}: добавлен транспорт {item}.",
  },
  transportUpdated: {
    title: "Транспорт изменён",
    body: "{name}: изменён транспорт {item}.",
  },
  transportRemoved: {
    title: "Транспорт удалён",
    body: "{name}: удалён транспорт {item}.",
  },
  flightAdded: {
    title: "Добавлен рейс",
    body: "{name}: добавлен рейс {item}.",
  },
  flightsAdded: {
    title: "Добавлены рейсы",
    body: "{name}: добавлены рейсы {item}.",
  },
  flightUpdated: {
    title: "Рейс изменён",
    body: "{name}: изменён рейс {item}.",
  },
  flightRemoved: {
    title: "Рейс удалён",
    body: "{name}: удалён рейс {item}.",
  },
  flightChanged: {
    title: "Изменения в рейсе {item}",
    body: "{route}: {changes}.",
  },
  stayAdded: {
    title: "Добавлено жильё",
    body: "{name}: добавлено «{item}».",
  },
  stayUpdated: {
    title: "Жильё изменено",
    body: "{name}: изменено «{item}».",
  },
  stayRemoved: {
    title: "Жильё удалено",
    body: "{name}: удалено «{item}».",
  },
  planAdded: {
    title: "Расписание обновлено",
    body: {
      one: "{name}: добавлено «{item}» на {count} день.",
      few: "{name}: добавлено «{item}» на {count} дня.",
      many: "{name}: добавлено «{item}» на {count} дней.",
      other: "{name}: добавлено «{item}» на {count} дня.",
    },
  },
  planUpdated: {
    title: "Расписание обновлено",
    body: {
      one: "{name}: изменено «{item}» на {count} день.",
      few: "{name}: изменено «{item}» на {count} дня.",
      many: "{name}: изменено «{item}» на {count} дней.",
      other: "{name}: изменено «{item}» на {count} дня.",
    },
  },
  planRemoved: {
    title: "Расписание обновлено",
    body: "{name}: удалено «{item}».",
  },
  assistantApplied: {
    title: "Поездка обновлена",
    body: "{name}: добавлено «{item}» из «Спросить Packstork».",
  },
  taskAdded: {
    title: "Добавлено дело",
    body: "{name}: добавлено «{item}».",
  },
  taskAssigned: {
    title: "Новое дело для вас",
    body: "{name} поручает вам: «{item}».",
  },
  taskDue: {
    title: "{item}",
    body: {
      zero: "Напоминание: {trip} начинается сегодня.",
      one: "Напоминание: до поездки {trip} остался {count} день.",
      few: "Напоминание: до поездки {trip} осталось {count} дня.",
      many: "Напоминание: до поездки {trip} осталось {count} дней.",
      other: "Напоминание: до поездки {trip} осталось {count} дня.",
    },
  },
  taskEarly: {
    title: "{item}",
    body: {
      one: "Срок {date}. До поездки {trip} остался {count} день.",
      few: "Срок {date}. До поездки {trip} осталось {count} дня.",
      many: "Срок {date}. До поездки {trip} осталось {count} дней.",
      other: "Срок {date}. До поездки {trip} осталось {count} дня.",
    },
  },
  taskDayOne: {
    title: "Ещё не сделано: {item}",
    body: "{trip} начинается сегодня.",
  },
  bell: {
    label: "Уведомления",
    labelUnread: "Уведомления, непрочитанных: {count}",
    fresh: "Новых: {count}",
    close: "Закрыть уведомления",
    caughtUp: "Новых уведомлений нет",
    caughtUpHint: "Здесь появятся приглашения, изменения и напоминания.",
    new: "Новые",
    earlier: "Ранее",
    pushReady: "Уведомления включены на этом устройстве.",
    pushDenied: "Уведомления заблокированы в настройках браузера.",
    pushUnsupported: "Этот браузер не может показывать уведомления.",
    pushOffer: "Получайте уведомления на этом устройстве, даже когда Packstork закрыт.",
    turnOn: "Включить",
    turnOff: "Выключить",
    justNow: "только что",
  },
};

export default notifications;
