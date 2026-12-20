import type { Messages } from "@/i18n/messages/en";
import type { Translation } from "@/i18n/translate";

const booking: Translation<Messages["booking"]> = {
  idea: "Ещё не забронировано",
  estimate: "Около {price}",
  checked: "проверено {date}",
  book: "Забронировать",
  bookedIt: "Забронировано",
  bookedItHint: "Отметить {name} как забронированное",
  marked: "Отмечено как забронированное. Номер подтверждения можно добавить в «Изменить».",
  notFound: "Этого плана больше нет. Обновите страницу.",
};

export default booking;
