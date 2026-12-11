import type { Messages } from "@/i18n/messages/en";
import type { Translation } from "@/i18n/translate";

const weather: Translation<Messages["weather"]> = {
  heading: "תחזית",
  sub: "מזג האוויר היומי מ-Open-Meteo לפי התאריכים של כל יעד.",
  emptyTitle: "אין עדיין תחזית",
  addDestination: "הוספת יעד",
  emptyBody: "התחזית עוקבת אחרי היעדים שלכם. הוסיפו על המפה את המקומות שאליהם אתם נוסעים, עם התאריכים, ומזג האוויר היומי יופיע כאן.",
  mm: "{value} מ״מ",
  kmh: "{value} קמ״ש",
  load: "טעינת תחזית",
  loading: "טוען תחזית...",
  saved: {
    one: "נשמר יום אחד.",
    other: "נשמרו {count} ימים.",
  },
  errors: {
    noDestinations: "הוסיפו יעד לפני טעינת מזג האוויר.",
    tooEarly: "מוקדם מדי לתחזית. חזרו כשבועיים לפני הטיול.",
    failed: "לא ניתן לטעון את התחזית כרגע. נסו שוב בעוד זמן מה.",
  },
  page: {
    title: "מזג אוויר",
    intro: "התחזית היומית לכל תחנה, בימים שאתם שם.",
    rainDays: {
      one: "יום אחד עם גשם או שלג",
      two: "יומיים עם גשם או שלג",
      other: "{count} ימים עם גשם או שלג",
    },
    dry: "יבש לאורך כל הדרך",
    rain: "גשם או שלג",
    wind: "רוח",
  },
  waiting: {
    title: "התחזית תגיע בהמשך",
    body: "תחזיות מגיעות עד כשבועיים קדימה. עד אז, כך מזג האוויר בדרך כלל בתאריכים האלה. טענו את התחזית שוב כשהטיול יתקרב.",
  },
  typical: {
    temps: "בדרך כלל {low} – {high}",
    rainDays: {
      one: "בערך יום אחד עם גשם או שלג",
      two: "בערך יומיים עם גשם או שלג",
      other: "בערך {count} ימים עם גשם או שלג",
    },
    dry: "בדרך כלל יבש",
    unavailable: "אין נתוני מזג אוויר מהעבר לתאריכים האלה.",
    source: "ממוצעים של אותם תאריכים ב-{years} השנים האחרונות, מ-Open-Meteo. זו לא תחזית.",
  },
  extremes: {
    warmest: "הכי חם",
    coldest: "הכי קר",
  },
  detail: {
    open: "פתיחת מזג האוויר ל{date}",
    feelsLike: "מורגש כמו {min} עד {max}",
    hourly: "שעה אחר שעה",
    rain: "גשם או שלג",
    rainChance: "סיכוי של {chance}%",
    rainHours: {
      one: "שעה אחת של גשם או שלג",
      two: "שעתיים של גשם או שלג",
      other: "{count} שעות של גשם או שלג",
    },
    noRain: "לא צפוי גשם או שלג",
    wind: "רוח",
    gusts: "משבים עד {value} קמ\"ש",
    from: "מכיוון {direction}",
    compass: {
      n: "צפון",
      ne: "צפון-מזרח",
      e: "מזרח",
      se: "דרום-מזרח",
      s: "דרום",
      sw: "דרום-מערב",
      w: "מערב",
      nw: "צפון-מערב",
    },
    uv: "מדד UV",
    uvLevel: {
      low: "נמוך",
      moderate: "בינוני",
      high: "גבוה",
      veryHigh: "גבוה מאוד",
      extreme: "קיצוני",
    },
    sun: "אור יום",
    sunrise: "זריחה",
    sunset: "שקיעה",
    daylight: "{hours} ש׳ {minutes} דק׳ של אור יום",
    loading: "טוענים את הפירוט השעתי…",
    failed: "לא הצלחנו לטעון את הפירוט השעתי כרגע. נסו שוב בעוד כמה רגעים.",
    source: "מ-Open-Meteo. תחזיות משתנות, כדאי לבדוק שוב קרוב יותר ליום.",
    hourlyKey: "% הוא הסיכוי לגשם או שלג, מ\"מ הוא הכמות הצפויה.",
  },
};

export default weather;
