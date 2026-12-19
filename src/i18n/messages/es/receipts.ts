import type { Messages } from "@/i18n/messages/en";
import type { Translation } from "@/i18n/translate";

const receipts: Translation<Messages["receipts"]> = {
  label: "Recibo (opcional)",
  replace: "Cambiar el recibo",
  open: "Recibo",
  remove: "Quitar el recibo",
  hint: "Una foto o PDF del recibo rellena el gasto.",
  nothing: "No se encontró un total ni un comercio en este recibo. Rellena el gasto a mano.",
  fields: {
    title: "título",
    amount: "importe",
    currency: "moneda",
    date: "fecha",
    category: "categoría",
  },
  errors: {
    chooseFile: "Elige una foto o un PDF del recibo.",
    readFailed: "No se pudo leer este recibo. Rellena el gasto a mano.",
  },
};

export default receipts;
