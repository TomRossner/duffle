import type { Messages } from "@/i18n/messages/en";
import type { Translation } from "@/i18n/translate";

const booking: Translation<Messages["booking"]> = {
  idea: "עוד לא הוזמן",
  estimate: "בערך {price}",
  checked: "נבדק ב־{date}",
  book: "להזמנה",
  bookedIt: "הזמנתי",
  bookedItHint: "לסמן את {name} כמוזמן",
  marked: "סומן כמוזמן. אפשר להוסיף את מספר האישור בעריכה.",
  notFound: "הפריט הזה כבר לא קיים. כדאי לרענן את הדף.",
};

export default booking;
