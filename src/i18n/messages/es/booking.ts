import type { Messages } from "@/i18n/messages/en";
import type { Translation } from "@/i18n/translate";

const booking: Translation<Messages["booking"]> = {
  idea: "Aún sin reservar",
  estimate: "Unos {price}",
  checked: "consultado el {date}",
  book: "Reservar",
  bookedIt: "Ya reservado",
  bookedItHint: "Marcar {name} como reservado",
  marked: "Marcado como reservado. Añade la confirmación en Editar.",
  notFound: "Ese plan ya no existe. Actualiza la página.",
};

export default booking;
