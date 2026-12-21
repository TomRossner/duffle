import type { Messages } from "@/i18n/messages/en";
import type { Translation } from "@/i18n/translate";

const share: Translation<Messages["share"]> = {
  dialog: {
    title: "קישור למשפחה",
    description: "עמוד לצפייה בלבד עם המסלול, הטיסות, הרכבות, הלינה והתוכניות של כל יום. בלי כסף, מסמכים, הערות או מספרי הזמנה.",
    turnOn: "יצירת קישור למשפחה",
    copy: "העתקת הקישור למשפחה",
    reset: "קישור חדש",
    turnOff: "כיבוי",
    resetHint: "קישור חדש מבטל את הקודם.",
  },
  readOnly: "לצפייה בלבד. שותף על ידי המטיילים מ־Packstork.",
  travelers: "מטיילים: {names}",
  route: "מסלול",
  bookings: "טיסות ולינה",
  days: "יום אחר יום",
  dayNumber: "יום {number}",
  free: "עוד לא תוכנן כלום.",
  day: {
    flight: "טיסה מ־{from} אל {to}",
    flightDetail: "{number} · נוחתת ב־{arrive}",
    transport: "{name}: מ־{from} אל {to}",
    arrives: "מגיע ב־{arrive}",
    checkIn: "צ׳ק־אין: {name}",
    checkOut: "צ׳ק־אאוט: {name}",
  },
  footer: "השעות לפי השעון המקומי של המטיילים.",
  errors: {
    admin: "רק מנהלי הטיול יכולים לשנות את הקישור למשפחה.",
  },
};

export default share;
