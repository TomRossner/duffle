import type { Messages } from "@/i18n/messages/en";
import type { Translation } from "@/i18n/translate";

const share: Translation<Messages["share"]> = {
  dialog: {
    title: "Ссылка для семьи",
    description: "Страница только для просмотра: маршрут, рейсы, поезда, жильё и планы на каждый день. Без денег, документов, заметок и номеров броней.",
    turnOn: "Создать ссылку для семьи",
    copy: "Скопировать ссылку",
    reset: "Новая ссылка",
    turnOff: "Отключить",
    resetHint: "Новая ссылка отключает старую.",
  },
  readOnly: "Только просмотр. Путешественники поделились из Packstork.",
  travelers: "Путешественники: {names}",
  route: "Маршрут",
  bookings: "Рейсы и жильё",
  days: "По дням",
  dayNumber: "День {number}",
  free: "Пока ничего не запланировано.",
  day: {
    flight: "Рейс {from} → {to}",
    flightDetail: "{number} · посадка в {arrive}",
    transport: "{name}: {from} → {to}",
    arrives: "Прибытие в {arrive}",
    checkIn: "Заезд: {name}",
    checkOut: "Выезд: {name}",
  },
  footer: "Время местное для путешественников.",
  errors: {
    admin: "Менять ссылку для семьи могут только администраторы поездки.",
  },
};

export default share;
