import { prisma } from "@/lib/prisma";

/**
 * Deletes saved forecast days that fall outside their destination's dates, for example after the trip or a
 * destination moved. Returns the query, so it can run inside a transaction.
 */
export function deleteStaleWeather(tripId: string) {
  return prisma.$executeRaw`DELETE FROM "WeatherDay" AS w
    USING "Destination" AS d
    WHERE w."destinationId" = d."id"
      AND d."tripId" = ${tripId}
      AND (w."date" < d."startDate" OR w."date" > d."endDate")`;
}
