-- Each way to pay is shown or hidden on its own, instead of all together.
ALTER TABLE "User" ADD COLUMN     "hiddenPaymentOptions" TEXT[] DEFAULT ARRAY[]::TEXT[];
UPDATE "User" SET "hiddenPaymentOptions" = ARRAY['paypal', 'bit', 'paybox'] WHERE "showPaymentLinks" = false;
ALTER TABLE "User" DROP COLUMN "showPaymentLinks";
