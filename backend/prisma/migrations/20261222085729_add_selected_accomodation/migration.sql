/*
  Warnings:

  - A unique constraint covering the columns `[selectedAccommodationId]` on the table `Trip` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "Trip" ADD COLUMN     "selectedAccommodationId" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "Trip_selectedAccommodationId_key" ON "Trip"("selectedAccommodationId");

-- AddForeignKey
ALTER TABLE "Trip" ADD CONSTRAINT "Trip_selectedAccommodationId_fkey" FOREIGN KEY ("selectedAccommodationId") REFERENCES "AccomodationOption"("id") ON DELETE SET NULL ON UPDATE CASCADE;
