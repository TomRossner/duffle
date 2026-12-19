import type { Messages } from "@/i18n/messages/en";
import type { Translation } from "@/i18n/translate";

const payments: Translation<Messages["payments"]> = {
  saved: "נשמר.",
  profile: {
    title: "קבלת החזרים",
    hint: "כשמישהו בטיול חייב לכם, ב״סגירת חשבון״ יופיעו לו כפתורים לשלם לכם מיד.",
  },
  form: {
    save: "שמירת אמצעי התשלום",
    paypal: "PayPal.me",
    paypalHint: "השם או הקישור שלכם ב־PayPal.me. הסכום יתמלא בשבילם.",
    revolut: "Revolut",
    revolutHint: "ה־‎@tag או קישור revolut.me שלכם.",
    bit: "ביט",
    bitHint: "מספר הנייד שלכם או קישור תשלום של ביט.",
  },
  pay: {
    paypal: "PayPal",
    revolut: "Revolut",
    bit: "ביט",
    bitPhone: "ביט {phone}",
    bitCopied: "המספר הועתק",
    bitPhoneHint: "העתיקו את המספר ושלחו {amount} בביט.",
  },
  errors: {
    paypal: "זה לא נראה כמו שם או קישור של PayPal.me.",
    revolut: "זה לא נראה כמו tag של Revolut.",
    bit: "הזינו מספר נייד ישראלי או קישור ב־bitpay.co.il.",
  },
};

export default payments;
