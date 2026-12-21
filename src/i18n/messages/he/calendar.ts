import type { Messages } from "@/i18n/messages/en";
import type { Translation } from "@/i18n/translate";

const calendar: Translation<Messages["calendar"]> = {
  feed: {
    name: "הטיולים ב־Packstork",
    flight: "{flight}: {from} ← {to}",
    transport: "{name}: {from} ← {to}",
    airport: "שדה התעופה {code}",
    arrives: "הגעה ל־{place} ב־{time} שעון מקומי",
    seats: "מושבים: {seats}",
    confirmation: "מספר הזמנה: {code}",
    checkIn: "צ'ק־אין: {name}",
    checkOut: "צ'ק־אאוט: {name}",
  },
  profile: {
    title: "יומן מסונכרן",
    hint: "הטיסות, הרכבות, הלינות והתוכניות שלך ביומן Google, Apple או Outlook. שינויים ב־Packstork מופיעים שם מעצמם.",
    turnOn: "הפעלת היומן",
    copy: "העתקת כתובת היומן",
    google: "Google Calendar",
    apple: "Apple Calendar",
    outlook: "Outlook",
    private: "כל מי שיש לו את הכתובת הזו רואה את התוכניות של הטיולים שלך. שמרו אותה לעצמכם, ואם היא דלפה, צרו כתובת חדשה.",
    reset: "כתובת חדשה",
    turnOff: "כיבוי",
  },
};

export default calendar;
