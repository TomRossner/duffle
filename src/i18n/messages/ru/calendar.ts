import type { Messages } from "@/i18n/messages/en";
import type { Translation } from "@/i18n/translate";

const calendar: Translation<Messages["calendar"]> = {
  feed: {
    name: "Поездки в Packstork",
    flight: "{flight}: {from} → {to}",
    transport: "{name}: {from} → {to}",
    airport: "Аэропорт {code}",
    arrives: "Прибытие в {place} в {time} по местному времени",
    seats: "Места: {seats}",
    confirmation: "Номер брони: {code}",
    checkIn: "Заезд: {name}",
    checkOut: "Выезд: {name}",
  },
  profile: {
    title: "Подписка на календарь",
    hint: "Рейсы, поезда, жильё и планы в Google, Apple или Outlook Календаре. Изменения в Packstork появляются там сами.",
    turnOn: "Включить календарь",
    copy: "Скопировать адрес календаря",
    google: "Google Календарь",
    apple: "Календарь Apple",
    outlook: "Outlook",
    private: "Любой, у кого есть этот адрес, видит планы ваших поездок. Не делитесь им; если он попал к другим, создайте новый.",
    reset: "Новый адрес",
    turnOff: "Выключить",
  },
};

export default calendar;
