import type { Messages } from "@/i18n/messages/en";
import type { Translation } from "@/i18n/translate";

const copy: Translation<Messages["copy"]> = {
  trigger: "העתקה",
  useAsTemplate: "שימוש כתבנית",
  title: "העתקת {name}",
  description: "טיול חדש כמו זה ({dates}), בתאריכים חדשים. עד שתזמינו אחרים, רק אתם תהיו בו.",
  name: "שם הטיול החדש",
  defaultName: "{name} (עותק)",
  startDate: "תאריך התחלה חדש",
  bring: "מה להעתיק",
  submit: "יצירת העותק",
  left: "הוצאות, מסמכים, מספרי הזמנה, מושבים וסימוני ✓ נשארים בטיול המקורי.",
  parts: {
    plans: {
      title: "מקומות ותוכניות",
      hint: "יעדים, פעילויות ותוכניות יומיות, מוזזים לתאריכים החדשים.",
    },
    bookings: {
      title: "הזמנות",
      hint: "טיסות, רכבות ולינה, בלי מספרי הזמנה ומושבים.",
    },
    todos: {
      title: "משימות",
      hint: "רשימת המשימות והתזכורות שלה, כולן לא מסומנות.",
    },
    packing: {
      title: "רשימת ציוד משותפת",
      hint: "מה כולם צריכים להביא.",
    },
    budget: {
      title: "תוכנית תקציב",
      hint: "גיליונות התקציב והשורות שלהם, בלי תשלומים.",
    },
  },
  template: {
    title: "להתחיל מטיול קודם",
    hint: "העתיקו טיול שתכננתם בעבר, עם המקומות, התוכניות והרשימות, לתאריכים חדשים.",
  },
  errors: {
    name: "תנו שם לטיול החדש.",
    date: "בחרו תאריך התחלה חדש.",
  },
};

export default copy;
