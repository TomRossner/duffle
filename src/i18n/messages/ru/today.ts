import type { Messages } from "@/i18n/messages/en";
import type { Translation } from "@/i18n/translate";

const today: Translation<Messages["today"]> = {
  title: "Сегодня",
  dayOf: "День {day} из {total}",
  next: "Дальше: {title} в {time}, через {wait}",
  free: "На сегодня ничего не запланировано. Наслаждайтесь свободным днём.",
  allDay: "Весь день",
  now: "Сейчас",
  tonight: "Сегодня ночью",
  nextFlight: "Ваш следующий рейс",
  departsIn: "Вылет через {wait}",
  checkInOpen: "онлайн-регистрация обычно уже открыта",
  checkInSoon: "онлайн-регистрация обычно открывается через {wait}",
  checkIn: "Заезд: {name}",
  checkOut: "Выезд: {name}",
  airport: "Аэропорт {code}",
};

export default today;
