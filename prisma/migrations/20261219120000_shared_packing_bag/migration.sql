-- AlterTable
ALTER TABLE "SharedPackingCheck" ADD COLUMN     "luggageId" TEXT;

-- CreateIndex
CREATE INDEX "SharedPackingCheck_luggageId_idx" ON "SharedPackingCheck"("luggageId");

-- AddForeignKey
ALTER TABLE "SharedPackingCheck" ADD CONSTRAINT "SharedPackingCheck_luggageId_fkey" FOREIGN KEY ("luggageId") REFERENCES "Luggage"("id") ON DELETE SET NULL ON UPDATE CASCADE;
