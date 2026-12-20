-- CreateEnum
CREATE TYPE "BookingStatus" AS ENUM ('IDEA', 'BOOKED', 'CANCELLED');

-- CreateEnum
CREATE TYPE "PlanStatus" AS ENUM ('DRAFT', 'USED', 'ARCHIVED');

-- AlterTable
ALTER TABLE "Trip" ADD COLUMN     "purpose" TEXT;

-- AlterTable
ALTER TABLE "Flight" ADD COLUMN     "bookingUrl" TEXT,
ADD COLUMN     "priceCheckedAt" TIMESTAMP(3),
ADD COLUMN     "priceCurrency" TEXT,
ADD COLUMN     "priceEstimate" DECIMAL(12,2),
ADD COLUMN     "status" "BookingStatus" NOT NULL DEFAULT 'BOOKED';

-- AlterTable
ALTER TABLE "Transport" ADD COLUMN     "bookingUrl" TEXT,
ADD COLUMN     "priceCheckedAt" TIMESTAMP(3),
ADD COLUMN     "priceCurrency" TEXT,
ADD COLUMN     "priceEstimate" DECIMAL(12,2),
ADD COLUMN     "status" "BookingStatus" NOT NULL DEFAULT 'BOOKED';

-- AlterTable
ALTER TABLE "Stay" ADD COLUMN     "bookingUrl" TEXT,
ADD COLUMN     "priceCheckedAt" TIMESTAMP(3),
ADD COLUMN     "priceCurrency" TEXT,
ADD COLUMN     "priceEstimate" DECIMAL(12,2),
ADD COLUMN     "status" "BookingStatus" NOT NULL DEFAULT 'BOOKED';

-- CreateTable
CREATE TABLE "TripPlan" (
    "id" TEXT NOT NULL,
    "ownerId" TEXT NOT NULL,
    "tripId" TEXT,
    "brief" JSONB NOT NULL,
    "options" JSONB NOT NULL DEFAULT '[]',
    "chosen" INTEGER,
    "locale" TEXT NOT NULL,
    "status" "PlanStatus" NOT NULL DEFAULT 'DRAFT',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "TripPlan_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PlanRun" (
    "id" TEXT NOT NULL,
    "planId" TEXT,
    "userId" TEXT NOT NULL,
    "kind" TEXT NOT NULL,
    "model" TEXT NOT NULL,
    "toolCalls" INTEGER NOT NULL DEFAULT 0,
    "inputTokens" INTEGER NOT NULL DEFAULT 0,
    "outputTokens" INTEGER NOT NULL DEFAULT 0,
    "ms" INTEGER NOT NULL DEFAULT 0,
    "error" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PlanRun_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "TripPlan_tripId_key" ON "TripPlan"("tripId");

-- CreateIndex
CREATE INDEX "TripPlan_ownerId_createdAt_idx" ON "TripPlan"("ownerId", "createdAt");

-- CreateIndex
CREATE INDEX "PlanRun_userId_createdAt_idx" ON "PlanRun"("userId", "createdAt");

-- AddForeignKey
ALTER TABLE "TripPlan" ADD CONSTRAINT "TripPlan_ownerId_fkey" FOREIGN KEY ("ownerId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TripPlan" ADD CONSTRAINT "TripPlan_tripId_fkey" FOREIGN KEY ("tripId") REFERENCES "Trip"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PlanRun" ADD CONSTRAINT "PlanRun_planId_fkey" FOREIGN KEY ("planId") REFERENCES "TripPlan"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PlanRun" ADD CONSTRAINT "PlanRun_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

