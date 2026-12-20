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
    bit: "ביט",
    bitHint: "מספר הנייד שלכם או קישור תשלום של ביט.",
    paybox: "PayBox",
    payboxHint: "מספר הנייד שלכם או קישור תשלום של PayBox.",
    show: "הצגה ב״סגירת חשבון״",
    usePhone: "שימוש במספר שלי {phone}",
  },
  pay: {
    copied: "המספר הועתק. ב־{service}, הדביקו אותו ושלחו {amount}.",
    phoneHint: "פותח את {service} ומעתיק את המספר",
    with: "תשלום עם",
  },
  errors: {
    paypal: "זה לא נראה כמו שם או קישור של PayPal.me.",
    bit: "הזינו מספר נייד ישראלי או קישור ב־bitpay.co.il.",
    paybox: "הזינו מספר נייד ישראלי או קישור תשלום של PayBox.",
  },
};

export default payments;
