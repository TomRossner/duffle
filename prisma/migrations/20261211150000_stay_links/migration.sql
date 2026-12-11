-- AlterTable
ALTER TABLE "Stay" ADD COLUMN     "links" TEXT[] DEFAULT ARRAY[]::TEXT[];
