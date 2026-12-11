import { formatDate } from "@/lib/dates";

/** Forecasts only reach about this many days ahead; a trip starting later has nothing to load yet. */
export const FORECAST_DAYS_AHEAD = 15;

export type DailyForecast = {
  date: string;
  tempMin: number;
  tempMax: number;
  precipitation: number;
  windSpeed: number;
  weatherCode: number;
  condition: string;
};

type DailyPayload = {
  time?: string[];
  weather_code?: number[];
  temperature_2m_max?: number[];
  temperature_2m_min?: number[];
  precipitation_sum?: number[];
  wind_speed_10m_max?: number[];
};

export function conditionFromCode(code: number) {
  if (code === 0) return "Clear";
  if (code <= 3) return "Cloudy";
  if (code === 45 || code === 48) return "Fog";
  if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) return "Rain";
  if (code >= 71 && code <= 77) return "Snow";
  if (code >= 95) return "Thunderstorm";
  return "Mixed";
}

function rowsFromDaily(daily: DailyPayload | undefined): DailyForecast[] {
  if (!daily?.time) return [];
  return daily.time.map((date, index) => {
    const weatherCode = daily.weather_code?.[index] ?? 0;
    return {
      date,
      tempMin: daily.temperature_2m_min?.[index] ?? 0,
      tempMax: daily.temperature_2m_max?.[index] ?? 0,
      precipitation: daily.precipitation_sum?.[index] ?? 0,
      windSpeed: daily.wind_speed_10m_max?.[index] ?? 0,
      weatherCode,
      condition: conditionFromCode(weatherCode),
    };
  });
}

async function fetchRange(
  base: string,
  lat: number,
  lng: number,
  start: string,
  end: string,
) {
  const params = new URLSearchParams({
    latitude: String(lat),
    longitude: String(lng),
    daily: "weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,wind_speed_10m_max",
    timezone: "auto",
    start_date: start,
    end_date: end,
  });
  const response = await fetch(`${base}?${params.toString()}`, { cache: "no-store" });
  if (!response.ok) return [];
  const data = (await response.json()) as { daily?: DailyPayload };
  return rowsFromDaily(data.daily);
}

export async function fetchDailyForecast(lat: number, lng: number, start: Date, end: Date) {
  const startKey = formatDate(start);
  const endKey = formatDate(end);
  const today = formatDate(new Date());

  const rows = new Map<string, DailyForecast>();
  const add = (items: DailyForecast[]) => {
    for (const item of items) rows.set(item.date, item);
  };

  if (endKey < today) {
    add(await fetchRange("https://archive-api.open-meteo.com/v1/archive", lat, lng, startKey, endKey));
  } else if (startKey >= today) {
    add(await fetchRange("https://api.open-meteo.com/v1/forecast", lat, lng, startKey, endKey));
  } else {
    const yesterday = new Date();
    yesterday.setUTCDate(yesterday.getUTCDate() - 1);
    add(
      await fetchRange(
        "https://archive-api.open-meteo.com/v1/archive",
        lat,
        lng,
        startKey,
        formatDate(yesterday),
      ),
    );
    add(await fetchRange("https://api.open-meteo.com/v1/forecast", lat, lng, today, endKey));
  }

  return [...rows.values()].sort((a, b) => a.date.localeCompare(b.date));
}

export type HourForecast = {
  /** Local time at the place, "2026-11-28T07:00". */
  time: string;
  temp: number;
  feelsLike: number | null;
  /** Chance of rain in percent; the archive for past days doesn't have it. */
  rainChance: number | null;
  precipitation: number;
  condition: string;
  isDay: boolean;
};

export type DayDetail = {
  hours: HourForecast[];
  feelsMin: number | null;
  feelsMax: number | null;
  rainChance: number | null;
  rainHours: number | null;
  gusts: number | null;
  /** Degrees the wind mostly blows from. */
  windDirection: number | null;
  uv: number | null;
  sunrise: string | null;
  sunset: string | null;
  /** Seconds of daylight. */
  daylight: number | null;
};

type DetailPayload = {
  hourly?: {
    time?: string[];
    temperature_2m?: (number | null)[];
    apparent_temperature?: (number | null)[];
    precipitation_probability?: (number | null)[];
    precipitation?: (number | null)[];
    weather_code?: (number | null)[];
    is_day?: (number | null)[];
  };
  daily?: {
    apparent_temperature_max?: (number | null)[];
    apparent_temperature_min?: (number | null)[];
    precipitation_probability_max?: (number | null)[];
    precipitation_hours?: (number | null)[];
    wind_gusts_10m_max?: (number | null)[];
    wind_direction_10m_dominant?: (number | null)[];
    uv_index_max?: (number | null)[];
    sunrise?: (string | null)[];
    sunset?: (string | null)[];
    daylight_duration?: (number | null)[];
  };
};

const DETAIL_DAILY_ARCHIVE =
  "apparent_temperature_max,apparent_temperature_min,precipitation_hours,wind_gusts_10m_max,wind_direction_10m_dominant,sunrise,sunset,daylight_duration";
const DETAIL_HOURLY_ARCHIVE = "temperature_2m,apparent_temperature,precipitation,weather_code,is_day";

/** One day in detail: the forecast service first, then the archive (which has fewer fields) for past days. */
export async function fetchDayDetail(lat: number, lng: number, date: string): Promise<DayDetail | null> {
  const sources = [
    {
      base: "https://api.open-meteo.com/v1/forecast",
      hourly: `${DETAIL_HOURLY_ARCHIVE},precipitation_probability`,
      daily: `${DETAIL_DAILY_ARCHIVE},precipitation_probability_max,uv_index_max`,
    },
    { base: "https://archive-api.open-meteo.com/v1/archive", hourly: DETAIL_HOURLY_ARCHIVE, daily: DETAIL_DAILY_ARCHIVE },
  ];
  for (const source of sources) {
    const params = new URLSearchParams({
      latitude: String(lat),
      longitude: String(lng),
      hourly: source.hourly,
      daily: source.daily,
      timezone: "auto",
      start_date: date,
      end_date: date,
    });
    try {
      // Detail is fetched when someone opens a day, so a short cache spares repeat opens.
      const response = await fetch(`${source.base}?${params.toString()}`, { next: { revalidate: 1800 } });
      if (!response.ok) continue;
      const data = (await response.json()) as DetailPayload;
      const hourly = data.hourly;
      if (!hourly?.time?.length) continue;
      const daily = data.daily ?? {};
      const first = <T,>(values: (T | null)[] | undefined) => values?.[0] ?? null;
      return {
        hours: hourly.time.map((time, index) => ({
          time,
          temp: hourly.temperature_2m?.[index] ?? 0,
          feelsLike: hourly.apparent_temperature?.[index] ?? null,
          rainChance: hourly.precipitation_probability?.[index] ?? null,
          precipitation: hourly.precipitation?.[index] ?? 0,
          condition: conditionFromCode(hourly.weather_code?.[index] ?? 0),
          isDay: (hourly.is_day?.[index] ?? 1) === 1,
        })),
        feelsMin: first(daily.apparent_temperature_min),
        feelsMax: first(daily.apparent_temperature_max),
        rainChance: first(daily.precipitation_probability_max),
        rainHours: first(daily.precipitation_hours),
        gusts: first(daily.wind_gusts_10m_max),
        windDirection: first(daily.wind_direction_10m_dominant),
        uv: first(daily.uv_index_max),
        sunrise: first(daily.sunrise),
        sunset: first(daily.sunset),
        daylight: first(daily.daylight_duration),
      };
    } catch {
      continue;
    }
  }
  return null;
}

/** Typical weather is averaged over the same dates in this many past years. */
export const TYPICAL_YEARS = 5;

/** Rain below this many millimetres doesn't count as a wet day. */
export const WET_DAY_MM = 1;

/** Typical days longer than this aren't fetched, so a very long stay doesn't pull years of data. */
const TYPICAL_MAX_DAYS = 120;

export type TypicalWeather = {
  /** Average daily high and low over the stay's dates in past years. */
  tempMax: number;
  tempMin: number;
  /** Average number of wet days per year over the stay's dates. */
  wetDays: number;
  /** The condition seen most often. */
  condition: string;
};

/**
 * What a stop's dates have usually been like: the same calendar days in each of the past few years,
 * from the archive in one request. Past weather doesn't change, so it's cached for a week.
 */
export async function fetchTypicalWeather(lat: number, lng: number, start: Date, end: Date): Promise<TypicalWeather | null> {
  const span = Math.min(Math.round((end.getTime() - start.getTime()) / 86_400_000), TYPICAL_MAX_DAYS - 1);
  const wanted = new Set<string>();
  const shift = (date: Date, years: number, days = 0) => {
    const shifted = new Date(date);
    shifted.setUTCFullYear(shifted.getUTCFullYear() - years);
    shifted.setUTCDate(shifted.getUTCDate() + days);
    return shifted;
  };
  for (let years = 1; years <= TYPICAL_YEARS; years += 1) {
    for (let day = 0; day <= span; day += 1) wanted.add(formatDate(shift(start, years, day)));
  }
  // The archive trails a few days behind today, so nothing later than last week is asked for.
  const lastWeek = new Date();
  lastWeek.setUTCDate(lastWeek.getUTCDate() - 7);
  const sorted = [...wanted].filter((key) => key <= formatDate(lastWeek)).sort();
  if (sorted.length === 0) return null;

  const params = new URLSearchParams({
    latitude: String(lat),
    longitude: String(lng),
    daily: "weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum",
    timezone: "auto",
    start_date: sorted[0],
    end_date: sorted[sorted.length - 1],
  });
  try {
    const response = await fetch(`https://archive-api.open-meteo.com/v1/archive?${params.toString()}`, {
      next: { revalidate: 7 * 86_400 },
    });
    if (!response.ok) return null;
    const data = (await response.json()) as { daily?: DailyPayload };
    const daily = data.daily;
    // Days the archive has no reading for come back as null; they're left out rather than counted as 0°.
    const days = rowsFromDaily(daily).filter(
      (day, index) =>
        wanted.has(day.date) && daily?.temperature_2m_max?.[index] != null && daily?.temperature_2m_min?.[index] != null,
    );
    if (days.length === 0) return null;
    const average = (values: number[]) => values.reduce((sum, value) => sum + value, 0) / values.length;
    const counts = new Map<string, number>();
    for (const day of days) counts.set(day.condition, (counts.get(day.condition) ?? 0) + 1);
    return {
      tempMax: average(days.map((day) => day.tempMax)),
      tempMin: average(days.map((day) => day.tempMin)),
      // Wet days in a stay this long, on average: the share of wet days times the stay's days.
      wetDays: (days.filter((day) => day.precipitation >= WET_DAY_MM).length / days.length) * (span + 1),
      condition: [...counts.entries()].sort((a, b) => b[1] - a[1])[0][0],
    };
  } catch {
    return null;
  }
}
