/*
  Warnings:

  - You are about to drop the column `address` on the `Doctor` table. All the data in the column will be lost.
  - You are about to drop the column `registrationNumber` on the `Doctor` table. All the data in the column will be lost.
  - Added the required column `licenseNumberonNumber` to the `Doctor` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "Doctor" DROP COLUMN "address",
DROP COLUMN "registrationNumber",
ADD COLUMN     "certificate" TEXT,
ADD COLUMN     "licenseNumberonNumber" TEXT NOT NULL,
ADD COLUMN     "phoneNumber" TEXT,
ALTER COLUMN "profilePhoto" DROP NOT NULL,
ALTER COLUMN "specialization" DROP NOT NULL,
ALTER COLUMN "qualifications" DROP NOT NULL,
ALTER COLUMN "currentWorkplace" DROP NOT NULL;
