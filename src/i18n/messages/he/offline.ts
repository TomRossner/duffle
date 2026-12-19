import type { Messages } from "@/i18n/messages/en";
import type { Translation } from "@/i18n/translate";

const offline: Translation<Messages["offline"]> = {
  title: "הטיולים שלך, בלי חיבור",
  intro: "אין חיבור לאינטרנט. זה העותק של הטיולים הנוכחיים והקרובים שנשמר במכשיר. אפשר לשנות אותו רק כשהחיבור חוזר.",
  saved: "נשמר {time}",
  back: "כל הטיולים",
  stays: "לינה",
  documents: "מסמכים",
  travelers: "נוסעים",
  nothing: "אין טיולים שמורים במכשיר הזה.",
  none: "לא נשמרו מסמכים.",
  retry: "נסו שוב",
  confirmation: "מספר הזמנה: {code}",
  seats: "מושבים: {seats}",
  arrives: "הגעה {time}",
  checkIn: "צ'ק־אין: {name}",
  checkOut: "צ'ק־אאוט: {name}",
  allDay: "כל היום",
};

export default offline;
