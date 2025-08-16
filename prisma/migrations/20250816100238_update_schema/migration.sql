/*
  Warnings:

  - You are about to drop the column `uom` on the `Product` table. All the data in the column will be lost.
  - Added the required column `unitOfMeasure` to the `Product` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "public"."Product" DROP COLUMN "uom",
ADD COLUMN     "conversionFactor" DOUBLE PRECISION,
ADD COLUMN     "conversionUnit" TEXT,
ADD COLUMN     "stock" DOUBLE PRECISION NOT NULL DEFAULT 0,
ADD COLUMN     "unitOfMeasure" TEXT NOT NULL;
