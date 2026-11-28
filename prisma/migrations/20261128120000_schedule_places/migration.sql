-- AlterTable
ALTER TABLE "ScheduleItem" ADD COLUMN     "placeId" TEXT,
ADD COLUMN     "toLat" DOUBLE PRECISION,
ADD COLUMN     "toLng" DOUBLE PRECISION,
ADD COLUMN     "toPlaceId" TEXT,
ADD COLUMN     "toPlaceName" TEXT;
