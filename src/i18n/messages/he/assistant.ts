import type { Messages } from "@/i18n/messages/en";
import type { Translation } from "@/i18n/translate";

const assistant: Translation<Messages["assistant"]> = {
  title: "שאלו את Packstork",
  description: "בקשו שינויים בטיול. Packstork מציע אותם, ושום דבר לא משתנה עד שתוסיפו אותם.",
  missing: {
    title: "מה חסר",
    none: "לא חסר שום דבר בולט.",
    nights: "אין לינה ללילות {range}.",
    fromAirport: "לא מתוכנן איך יוצאים מ-{airport} אחרי שטיסה {flight} נוחתת ב-{date}.",
    toAirport: "לא מתוכנן איך מגיעים ל-{airport} לטיסה {flight} ב-{date}.",
    unbooked: {
      one: "רעיון אחד עוד לא הוזמן, והטיול בעוד {days} ימים.",
      two: "שני רעיונות עוד לא הוזמנו, והטיול בעוד {days} ימים.",
      other: "{count} רעיונות עוד לא הוזמנו, והטיול בעוד {days} ימים.",
    },
    insurance: "עדיין אין ביטוח נסיעות לטיול.",
    ask: "בקשו מ-Packstork להשלים",
    askText: "מה חסר לנו? איך אפשר להשלים את החסר?",
  },
  ask: {
    label: "מה אתם צריכים?",
    placeholder: "למצוא לינה זולה יותר לשלושת הלילות האחרונים",
    examples: "לדוגמה",
    example1: "למצוא לינה זולה יותר לשלושת הלילות האחרונים",
    example2: "להוסיף טיול יום ביום פנוי",
    example3: "איך מגיעים משדה התעופה ללינה?",
    example4: "גשם ביום חמישי: מה אפשר לעשות בפנים?",
    submit: "שאלו",
    sending: "שואלים…",
    notConfigured: "העוזר צריך חיבור ל-AI, והוא לא מוגדר בשרת הזה.",
    privacy: "Packstork שולח ל-AI את המקומות, התאריכים וההזמנות של הטיול, בלי שמות או כתובות אימייל.",
  },
  requests: {
    title: "הצעות",
  },
  status: {
    thinking: "קוראים את הטיול…",
    searching: "מחפשים: {query}",
    writing: "כותבים את ההצעות…",
    failed: "Packstork לא הצליח לענות הפעם. נסו לשאול שוב.",
    stale: "זה לקח יותר מדי זמן ונעצר. נסו לשאול שוב.",
    discarded: "נדחתה",
  },
  ops: {
    addStay: "לינה",
    addFlight: "טיסה",
    addTransport: "התניידות",
    addActivity: "פעילות",
    addTask: "משימה",
    addBudgetRow: "תקציב",
    added: "נוסף",
    notBooked: "נוסף כעוד לא מוזמן",
    due: {
      one: "תאריך יעד: יום לפני הטיול",
      two: "תאריך יעד: יומיים לפני הטיול",
      other: "תאריך יעד: {count} ימים לפני הטיול",
    },
    dueFirstDay: "תאריך יעד: היום הראשון של הטיול",
    forEveryone: "לכולם",
    open: "פתיחה",
  },
  actions: {
    add: {
      one: "הוספת שינוי אחד לטיול",
      two: "הוספת שני שינויים לטיול",
      other: "הוספת {count} שינויים לטיול",
    },
    dismiss: "דחייה",
    adviceOnly: "אין שינויים להוסיף: התשובה הזו היא עצה בלבד.",
  },
  errors: {
    empty: "כתבו קודם מה אתם צריכים.",
    limit: "ניצלתם היום את {count} ההרצות של המתכנן והעוזר. נסו שוב מחר.",
    busy: "Packstork עדיין עונה על השאלה הקודמת בטיול הזה. נסו שוב בעוד דקה.",
    notFound: "ההצעה הזו כבר לא קיימת.",
    notReady: "ההצעה הזו עוד לא מוכנה.",
    nothingChosen: "בחרו לפחות שינוי אחד להוספה.",
    applyFailed: "לא הצלחנו להוסיף את השינויים. שום דבר לא השתנה.",
    generic: "משהו השתבש. נסו שוב.",
  },
};

export default assistant;
