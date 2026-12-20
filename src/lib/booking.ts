/** A flight, stay or transport leg's booking state, as the cards show it. */
export type BookingIdea = {
  status: "IDEA" | "BOOKED" | "CANCELLED";
  bookingUrl: string | null;
  /** The planner's estimate for the whole item, as a plain number (Decimal doesn't cross to the client). */
  priceEstimate: number | null;
  priceCurrency: string | null;
  priceCheckedAt: Date | null;
};

/** Turns a Prisma row's booking fields into what the card needs. */
export function bookingIdeaOf(row: {
  status: BookingIdea["status"];
  bookingUrl: string | null;
  priceEstimate: unknown;
  priceCurrency: string | null;
  priceCheckedAt: Date | null;
}): BookingIdea {
  return {
    status: row.status,
    bookingUrl: row.bookingUrl,
    priceEstimate: row.priceEstimate == null ? null : Number(row.priceEstimate),
    priceCurrency: row.priceCurrency,
    priceCheckedAt: row.priceCheckedAt,
  };
}
