-- AlterTable
ALTER TABLE "TripTask" ADD COLUMN     "dayOneNudge" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN     "earlyReminders" INTEGER[] DEFAULT ARRAY[]::INTEGER[];

-- AlterTable: keep reminders already sent, so nobody is reminded twice.
ALTER TABLE "TripTaskCheck" ADD COLUMN     "remindersSent" DATE[] DEFAULT ARRAY[]::DATE[];
UPDATE "TripTaskCheck" SET "remindersSent" = CASE WHEN "remindedFor" IS NULL THEN ARRAY[]::DATE[] ELSE ARRAY["remindedFor"] END;
ALTER TABLE "TripTaskCheck" DROP COLUMN "remindedFor";
