import type { Messages } from "@/i18n/messages/en";
import type { Translation } from "@/i18n/translate";

const entry: Translation<Messages["entry"]> = {
  title: "כניסה ואשרות",
  hint: "מה כל מדינה בטיול דורשת מהדרכון של כל מטייל.",
  you: "את/ה",
  kinds: {
    home: "מדינת הבית",
    free: "בלי צורך באשרה",
    freeDays: {
      one: "בלי אשרה, יום אחד",
      two: "בלי אשרה, יומיים",
      other: "בלי אשרה, {count} ימים",
    },
    eta: "צריך ETA מקוון",
    arrival: "אשרה בהגעה",
    evisa: "צריך ויזה אלקטרונית",
    visa: "צריך אשרה",
    refused: "הכניסה אסורה",
  },
  unknown: "אין מידע",
  noPassport: "לא הוגדר דרכון",
  withPassport: "עם דרכון {country}",
  expiry: {
    expired: "הדרכון שלכם פג ב־{date}, לפני סוף הטיול. חדשו אותו לפני היציאה.",
    soon: "הדרכון שלכם פג ב־{date}. מדינות רבות דורשות 6 חודשי תוקף אחרי היציאה, אז כדאי לבדוק לפני הנסיעה.",
  },
  official: "בדיקה בכללים הרשמיים",
  addPassport: "הוספת הדרכון שלכם",
  confirmPassport: "אישור הדרכון שלכם",
  disclaimer: "הכללים משתנים, אז כדאי לבדוק לפני ההזמנה.",
  passports: {
    title: "דרכונים",
    hint: "המדינות שהדרכונים שלהן בידיכם. הטיולים מראים לפיהן מה כל מדינה דורשת מכם.",
    save: "שמירת הדרכונים",
    saved: "נשמר.",
  },
};

export default entry;
