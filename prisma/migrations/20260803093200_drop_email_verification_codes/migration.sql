/*
  Warnings:

  - You are about to drop the `email_verification_codes` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE "email_verification_codes" DROP CONSTRAINT "fk_verification_user";

-- DropTable
DROP TABLE "email_verification_codes";
