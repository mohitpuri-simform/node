-- AlterTable
ALTER TABLE "users" ADD COLUMN     "dailyReportEnabled" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "dailyReportTime" VARCHAR(5),
ADD COLUMN     "dailyReportTimezone" VARCHAR(64);
