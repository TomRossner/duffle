import type { Messages } from "@/i18n/messages/en";
import type { Translation } from "@/i18n/translate";

const todos: Translation<Messages["todos"]> = {
  head: {
    title: "משימות",
    intro: "מה שצריך לסדר לפני היציאה, עם תזכורת כשמגיע הזמן.",
    reminderHint: "התזכורות מגיעות ב-9:00 לפי השעון שלך, בפעמון ובהתראת פוש במכשירים שבהם ההתראות מופעלות. סימון המשימה כבוצעה עוצר אותן.",
    progress: "{done} מתוך {total} בוצעו",
  },
  add: "הוספת משימה",
  addDescription: "כל מי שבטיול רואה אותה. בוחרים מי עושה אותה ומתי תגיע התזכורת.",
  editTitle: "עריכת {name}",
  editDescription: "השינויים חלים על כל מי שבטיול.",
  confirmDelete: "למחוק את \"{name}\"?",
  empty: {
    title: "אין עדיין משימות",
    body: "אפשר להוסיף דברים כמו הגדרת eSIM, רכישת ביטוח נסיעות או הזמנת הסעה לשדה, ו-Packstork יזכיר למי שצריך לעשות אותם.",
  },
  fields: {
    title: "משימה",
    titlePlaceholder: "הגדרת eSIM",
    note: "הערה",
    notePlaceholder: "פרטים או קישור, לא חובה",
    who: "מי עושה את זה",
    everyone: "כולם, כל אחד לעצמו",
    due: "תאריך יעד",
    none: "בלי תאריך יעד",
    onTheDay: "ביום הראשון של הטיול",
    daysBefore: {
      one: "יום אחד לפני הטיול",
      two: "יומיים לפני הטיול",
      other: "{count} ימים לפני הטיול",
    },
    alsoRemind: "תזכורות נוספות",
    early: {
      week: "שבוע לפני",
      twoWeeks: "שבועיים לפני",
      month: "חודש לפני",
    },
    dayOne: "תזכורת ביום הראשון של הטיול אם עדיין לא בוצע",
    alsoRemindHint: "תזכורות מוקדמות נספרות מתאריך היעד.",
    alsoRemindNeedsDue: "בחרו תאריך יעד כדי להוסיף תזכורות.",
  },
  sections: {
    open: "לביצוע",
    done: "בוצע",
  },
  who: {
    everyone: "כולם",
    unassigned: "לא שויך",
    you: "את/ה",
  },
  status: {
    overdue: "באיחור מאז {date}",
    today: "להיום",
    upcoming: "עד {date}",
    none: "בלי תאריך יעד",
  },
  when: {
    zero: "ביום הראשון",
    one: "יום לפני",
    two: "יומיים לפני",
    other: "{count} ימים לפני",
  },
  extraReminders: {
    one: "+תזכורת אחת",
    other: "+{count} תזכורות",
  },
  mark: "סימון {name} כבוצע",
  travelersDone: "{count} מתוך {total} מטיילים סיימו",
  onlyAssignee: "רק {name} יכול/ה לסמן את זה.",
  home: {
    title: "בקרוב",
    seeAll: "לכל המשימות",
    empty: "הרשימה ריקה. אפשר להוסיף מה שצריך לסדר לפני הטיול.",
    add: "הוספת משימות",
    allDone: "הכול מוכן. לא נשאר לך מה לעשות.",
    more: {
      one: "עוד משימה אחת",
      other: "עוד {count} משימות",
    },
  },
  errors: {
    title: "כתבו מה צריך לעשות.",
    daysBefore: "בחרו מתי להזכיר, עד 90 ימים לפני הטיול.",
    who: "בחרו מישהו מהטיול.",
    notFound: "המשימה הזו לא שייכת לטיול הזה.",
    notYours: "רק מי שהמשימה שלו יכול לסמן אותה.",
  },
};

export default todos;
