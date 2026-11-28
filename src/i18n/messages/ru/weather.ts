import type { Messages } from "@/i18n/messages/en";
import type { Translation } from "@/i18n/translate";

const weather: Translation<Messages["weather"]> = {
  heading: "Прогноз",
  sub: "Погода по дням от Open-Meteo на даты каждого направления.",
  emptyTitle: "Прогноза пока нет",
  addDestination: "Добавить направление",
  emptyBody: "Прогноз строится по вашим направлениям. Добавьте на карте места, куда едете, с датами, и их погода по дням появится здесь.",
  mm: "{value} мм",
  kmh: "{value} км/ч",
  load: "Загрузить прогноз",
  loading: "Загружаем прогноз...",
  saved: {
    one: "Сохранён {count} день.",
    few: "Сохранено {count} дня.",
    many: "Сохранено {count} дней.",
    other: "Сохранено {count} дня.",
  },
  errors: {
    noDestinations: "Добавьте направление, прежде чем загружать погоду.",
    tooEarly: "Для прогноза ещё рано. Загляните примерно за две недели до поездки.",
    failed: "Не удалось загрузить прогноз. Попробуйте чуть позже.",
  },
  page: {
    title: "Погода",
    intro: "Прогноз по дням для каждой остановки на время вашего пребывания.",
    rainDays: {
      one: "{count} день с дождём",
      few: "{count} дня с дождём",
      many: "{count} дней с дождём",
      other: "{count} дня с дождём",
    },
    dry: "Без дождя",
    rain: "Дождь",
    wind: "Ветер",
  },
  waiting: {
    title: "Прогноз появится позже",
    body: "Прогноз доступен примерно на две недели вперёд. Загрузите его снова ближе к этим датам.",
  },
  extremes: {
    warmest: "Теплее всего",
    coldest: "Холоднее всего",
  },
};

export default weather;
