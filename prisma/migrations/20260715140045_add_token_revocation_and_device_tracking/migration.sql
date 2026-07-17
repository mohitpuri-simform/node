-- AlterTable
ALTER TABLE "refresh_tokens" ADD COLUMN     "device_name" VARCHAR(255),
ADD COLUMN     "ip_address" VARCHAR(45),
ADD COLUMN     "revoked_at" TIMESTAMPTZ(6);

-- AlterTable
ALTER TABLE "users" ADD COLUMN     "token_version" INTEGER NOT NULL DEFAULT 0;
