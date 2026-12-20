import type { Messages } from "@/i18n/messages/en";
import type { Translation } from "@/i18n/translate";

const ui: Translation<Messages["ui"]> = {
  openEmailLink: "Открыть ссылку из письма",
  smtpNote: " (показано, потому что SMTP не настроен)",
  inviteLinkHint: "Отправьте эту ссылку участнику. Она привязана к указанной почте.",
  confirmTitle: "Вы уверены?",
  confirmGeneric: "Выполнить это действие?",
  costOptional: "Стоимость (необязательно)",
  currency: "Валюта",
  decrease: "Уменьшить",
  increase: "Увеличить",
  rateOptional: "Курс (необязательно)",
  rateNotNeeded: "Не нужен",
  ratePlaceholder: "1 {currency} = ? {base}",
  rateSame: "Суммы в {base} не нужно пересчитывать.",
  rateHint: "Сколько {base} стоит один {currency}. Оставьте пустым, чтобы взять курс того дня.",
  tripCurrency: "Валюта поездки",
  dateRange: {
    dates: "Даты",
    date: "Дата",
    placeholder: "Выберите даты",
    placeholderOne: "Выберите дату",
    pickStart: "Выберите первый день",
    pickEnd: "Теперь выберите последний день",
    previousMonth: "Предыдущий месяц",
    nextMonth: "Следующий месяц",
    month: "Месяц",
    year: "Год",
    clear: "Очистить",
    required: "Выберите даты.",
    requiredOne: "Выберите дату.",
  },
};

export default ui;
