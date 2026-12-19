-- AlterTable
ALTER TABLE "User" ADD COLUMN     "passportCountries" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN     "paypalMe" TEXT,
ADD COLUMN     "revolutTag" TEXT,
ADD COLUMN     "bit" TEXT,
ADD COLUMN     "calendarToken" TEXT;

-- AlterTable
ALTER TABLE "Trip" ADD COLUMN     "shareToken" TEXT;

-- AlterTable
ALTER TABLE "Expense" ADD COLUMN     "receiptKey" TEXT,
ADD COLUMN     "receiptType" TEXT;

-- CreateTable
CREATE TABLE "Transport" (
    "id" TEXT NOT NULL,
    "tripId" TEXT NOT NULL,
    "mode" TEXT NOT NULL,
    "operator" TEXT,
    "number" TEXT,
    "fromName" TEXT NOT NULL,
    "fromPlaceId" TEXT,
    "fromLat" DOUBLE PRECISION,
    "fromLng" DOUBLE PRECISION,
    "toName" TEXT,
    "toPlaceId" TEXT,
    "toLat" DOUBLE PRECISION,
    "toLng" DOUBLE PRECISION,
    "departAt" TIMESTAMP(3) NOT NULL,
    "arriveAt" TIMESTAMP(3) NOT NULL,
    "confirmation" TEXT,
    "seats" TEXT,
    "notes" TEXT,
    "expenseId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Transport_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TransportTraveler" (
    "transportId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,

    CONSTRAINT "TransportTraveler_pkey" PRIMARY KEY ("transportId","userId")
);

-- CreateIndex
CREATE UNIQUE INDEX "User_calendarToken_key" ON "User"("calendarToken");

-- CreateIndex
CREATE UNIQUE INDEX "Trip_shareToken_key" ON "Trip"("shareToken");

-- CreateIndex
CREATE UNIQUE INDEX "Transport_expenseId_key" ON "Transport"("expenseId");

-- CreateIndex
CREATE INDEX "Transport_tripId_idx" ON "Transport"("tripId");

-- AddForeignKey
ALTER TABLE "Transport" ADD CONSTRAINT "Transport_tripId_fkey" FOREIGN KEY ("tripId") REFERENCES "Trip"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Transport" ADD CONSTRAINT "Transport_expenseId_fkey" FOREIGN KEY ("expenseId") REFERENCES "Expense"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TransportTraveler" ADD CONSTRAINT "TransportTraveler_transportId_fkey" FOREIGN KEY ("transportId") REFERENCES "Transport"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TransportTraveler" ADD CONSTRAINT "TransportTraveler_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
