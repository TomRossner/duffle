import type { Messages } from "@/i18n/messages/en";
import type { Translation } from "@/i18n/translate";

const offline: Translation<Messages["offline"]> = {
  title: "Ваши поездки офлайн",
  intro: "Нет подключения. Это копия текущих и ближайших поездок, сохранённая на устройстве. Изменить её можно будет, когда подключение вернётся.",
  saved: "Сохранено {time}",
  back: "Все поездки",
  stays: "Жильё",
  documents: "Документы",
  travelers: "Путешественники",
  nothing: "На этом устройстве нет сохранённых поездок.",
  none: "Документы не сохранены.",
  retry: "Повторить",
  confirmation: "Номер брони: {code}",
  seats: "Места: {seats}",
  arrives: "прибытие в {time}",
  checkIn: "Заезд: {name}",
  checkOut: "Выезд: {name}",
  allDay: "Весь день",
};

export default offline;
