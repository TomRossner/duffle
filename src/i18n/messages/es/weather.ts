import type { Messages } from "@/i18n/messages/en";
import type { Translation } from "@/i18n/translate";

const weather: Translation<Messages["weather"]> = {
  heading: "Previsión",
  sub: "El tiempo diario de Open-Meteo para las fechas de cada destino.",
  emptyTitle: "Aún no hay previsión",
  addDestination: "Añadir un destino",
  emptyBody: "La previsión sigue a tus destinos. Añade en el mapa los lugares a los que vas, con sus fechas, y aquí aparecerá su tiempo diario.",
  mm: "{value} mm",
  kmh: "{value} km/h",
  load: "Cargar previsión",
  loading: "Cargando previsión...",
  saved: {
    one: "Se guardó {count} día.",
    other: "Se guardaron {count} días.",
  },
  errors: {
    noDestinations: "Añade un destino antes de cargar el tiempo.",
    tooEarly: "Aún es pronto para la previsión. Vuelve unas dos semanas antes del viaje.",
    failed: "No se pudo cargar la previsión ahora. Inténtalo de nuevo en un rato.",
  },
  page: {
    title: "Tiempo",
    intro: "El pronóstico diario de cada parada, en los días que estás allí.",
    rainDays: {
      one: "{count} día con lluvia o nieve",
      other: "{count} días con lluvia o nieve",
    },
    dry: "Seco todo el tiempo",
    rain: "Lluvia o nieve",
    wind: "Viento",
  },
  waiting: {
    title: "Pronóstico más adelante",
    body: "Los pronósticos llegan a unas dos semanas vista. Mientras tanto, así suele ser el tiempo en estas fechas. Vuelve a cargar el pronóstico cuando se acerque el viaje.",
  },
  typical: {
    temps: "Normalmente {low} – {high}",
    rainDays: {
      one: "Unos {count} día con lluvia o nieve",
      other: "Unos {count} días con lluvia o nieve",
    },
    dry: "Normalmente seco",
    unavailable: "No hay datos del tiempo pasado para estas fechas.",
    source: "Promedios de las mismas fechas en los últimos {years} años, de Open-Meteo. No es un pronóstico.",
  },
  extremes: {
    warmest: "El más cálido",
    coldest: "El más frío",
  },
  detail: {
    open: "Abrir el tiempo del {date}",
    feelsLike: "Sensación de {min} a {max}",
    hourly: "Hora a hora",
    rain: "Lluvia o nieve",
    rainChance: "{chance} % de probabilidad",
    rainHours: {
      one: "{count} hora de lluvia o nieve",
      other: "{count} horas de lluvia o nieve",
    },
    noRain: "No se espera lluvia ni nieve",
    wind: "Viento",
    gusts: "Rachas de hasta {value} km/h",
    from: "Del {direction}",
    compass: {
      n: "norte",
      ne: "noreste",
      e: "este",
      se: "sureste",
      s: "sur",
      sw: "suroeste",
      w: "oeste",
      nw: "noroeste",
    },
    uv: "Índice UV",
    uvLevel: {
      low: "Bajo",
      moderate: "Moderado",
      high: "Alto",
      veryHigh: "Muy alto",
      extreme: "Extremo",
    },
    sun: "Luz del día",
    sunrise: "Amanecer",
    sunset: "Atardecer",
    daylight: "{hours} h {minutes} min de luz",
    loading: "Cargando los detalles por hora…",
    failed: "No se pudieron cargar los detalles por hora. Inténtalo de nuevo en un rato.",
    source: "De Open-Meteo. Los pronósticos cambian, vuelve a mirar cuando se acerque el día.",
    hourlyKey: "% es la probabilidad de lluvia o nieve; mm, la cantidad prevista.",
  },
};

export default weather;
