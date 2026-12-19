import type { Messages } from "@/i18n/messages/en";
import type { Translation } from "@/i18n/translate";

const transport: Translation<Messages["transport"]> = {
  modes: {
    TRAIN: "רכבת",
    BUS: "אוטובוס",
    FERRY: "מעבורת",
    CAR: "רכב שכור",
    OTHER: "אחר",
  },
  form: {
    mode: "סוג",
    operator: "מפעיל",
    company: "חברת השכרה",
    number: "מספר",
    carClass: "רכב או קבוצה",
    from: "מ־",
    to: "אל",
    pickUp: "איסוף",
    dropOff: "החזרה",
    departs: "יציאה",
    arrives: "הגעה",
    pickUpTime: "שעת איסוף",
    dropOffTime: "שעת החזרה",
    confirmation: "מספר הזמנה",
    seats: "מושבים (לא חובה)",
    travelers: "נוסעים",
    drivers: "נהגים",
    notes: "הערות",
    save: "שמירה",
  },
  placeholders: {
    operator: {
      TRAIN: "Eurostar",
      BUS: "FlixBus",
      FERRY: "Moby Lines",
      CAR: "Hertz",
      OTHER: "חברה",
    },
    number: {
      TRAIN: "9014",
      BUS: "N123",
      FERRY: "הפלגה 7",
      CAR: "SUV קומפקטי",
      OTHER: "מספר",
    },
    from: {
      TRAIN: "London St Pancras",
      BUS: "תחנה מרכזית",
      FERRY: "נמל יציאה",
      CAR: "דלפק איסוף",
      OTHER: "מאיפה יוצאים",
    },
    to: {
      TRAIN: "Paris Gare du Nord",
      BUS: "תחנת אוטובוס",
      FERRY: "נמל הגעה",
      CAR: "דלפק החזרה",
      OTHER: "לאן נוסעים",
    },
    seats: "קרון 7, 42 ו־43",
  },
  details: {
    seats: "מושבים",
    route: "מסלול",
    pickUpDropOff: "איסוף והחזרה",
    cost: "עלות",
  },
  errors: {
    mode: "בחרו סוג תחבורה.",
    times: "הוסיפו שעת יציאה ושעת הגעה.",
    from: "הוסיפו מאיפה יוצאים.",
    notFound: "ההזמנה הזו כבר לא בטיול.",
  },
};

export default transport;
