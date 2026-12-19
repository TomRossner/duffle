import type { Messages } from "@/i18n/messages/en";
import type { Translation } from "@/i18n/translate";

const transport: Translation<Messages["transport"]> = {
  modes: {
    TRAIN: "Поезд",
    BUS: "Автобус",
    FERRY: "Паром",
    CAR: "Прокат авто",
    OTHER: "Другое",
  },
  form: {
    mode: "Тип",
    operator: "Перевозчик",
    company: "Прокатная компания",
    number: "Номер",
    carClass: "Машина или класс",
    from: "Откуда",
    to: "Куда",
    pickUp: "Получение",
    dropOff: "Возврат",
    departs: "Отправление",
    arrives: "Прибытие",
    pickUpTime: "Время получения",
    dropOffTime: "Время возврата",
    confirmation: "Номер брони",
    seats: "Места (необязательно)",
    travelers: "Путешественники",
    drivers: "Водители",
    notes: "Заметки",
    save: "Сохранить",
  },
  placeholders: {
    operator: {
      TRAIN: "Eurostar",
      BUS: "FlixBus",
      FERRY: "Moby Lines",
      CAR: "Hertz",
      OTHER: "Компания",
    },
    number: {
      TRAIN: "9014",
      BUS: "N123",
      FERRY: "Рейс 7",
      CAR: "Компактный SUV",
      OTHER: "Номер",
    },
    from: {
      TRAIN: "London St Pancras",
      BUS: "Автовокзал",
      FERRY: "Порт отправления",
      CAR: "Стойка выдачи",
      OTHER: "Откуда отправляется",
    },
    to: {
      TRAIN: "Paris Gare du Nord",
      BUS: "Остановка",
      FERRY: "Порт прибытия",
      CAR: "Стойка возврата",
      OTHER: "Куда едет",
    },
    seats: "Вагон 7, места 42 и 43",
  },
  details: {
    seats: "Места",
    route: "Маршрут",
    pickUpDropOff: "Получение и возврат",
    cost: "Стоимость",
  },
  errors: {
    mode: "Выберите тип транспорта.",
    times: "Добавьте время отправления и прибытия.",
    from: "Добавьте, откуда отправление.",
    notFound: "Этой брони больше нет в поездке.",
  },
};

export default transport;
