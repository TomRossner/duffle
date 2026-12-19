-- Revolut is no longer offered on Settle up; PayBox takes its place.
ALTER TABLE "User" DROP COLUMN "revolutTag",
ADD COLUMN     "paybox" TEXT;
