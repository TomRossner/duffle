import type { Messages } from "@/i18n/messages/en";
import type { Translation } from "@/i18n/translate";

const today: Translation<Messages["today"]> = {
  title: "היום",
  dayOf: "יום {day} מתוך {total}",
  next: "הבא בתור: {title} ב־{time}, בעוד {wait}",
  free: "אין תוכניות להיום. תיהנו מיום חופשי.",
  allDay: "כל היום",
  now: "עכשיו",
  tonight: "הלילה",
  nextFlight: "הטיסה הבאה שלך",
  departsIn: "ממריאה בעוד {wait}",
  checkInOpen: "הצ'ק־אין המקוון בדרך כלל כבר פתוח",
  checkInSoon: "הצ'ק־אין המקוון נפתח בדרך כלל בעוד {wait}",
  checkIn: "צ'ק־אין ב־{name}",
  checkOut: "צ'ק־אאוט מ־{name}",
  airport: "שדה התעופה {code}",
};

export default today;
