-- Merge WHATSAPP, SHOPIFY, WEBSITE into ONLINE; keep LOCAL

CREATE TYPE "Channel_new" AS ENUM ('ONLINE', 'LOCAL');

ALTER TABLE "DispatchEntry" ALTER COLUMN "channel" TYPE TEXT;

UPDATE "DispatchEntry"
SET "channel" = 'ONLINE'
WHERE "channel" IN ('WHATSAPP', 'SHOPIFY', 'WEBSITE');

ALTER TABLE "DispatchEntry"
  ALTER COLUMN "channel" TYPE "Channel_new"
  USING ("channel"::"Channel_new");

DROP TYPE "Channel";
ALTER TYPE "Channel_new" RENAME TO "Channel";
