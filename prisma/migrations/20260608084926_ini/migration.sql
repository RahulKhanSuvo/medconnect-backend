/*
  Warnings:

  - You are about to drop the column `fullName` on the `Patient` table. All the data in the column will be lost.
  - Added the required column `name` to the `Patient` table without a default value. This is not possible if the table is not empty.

*/
-- CreateEnum
CREATE TYPE "Role" AS ENUM ('PATIENT', 'DOCTOR', 'NURSE', 'CLINIC', 'SUPER_ADMIN');

-- CreateEnum
CREATE TYPE "userStatus" AS ENUM ('ACTIVE', 'BLOCKED', 'DELETED');

-- AlterTable
ALTER TABLE "Patient" DROP COLUMN "fullName",
ADD COLUMN     "name" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "user" ADD COLUMN     "role" "Role" NOT NULL DEFAULT 'PATIENT',
ADD COLUMN     "status" "userStatus" NOT NULL DEFAULT 'ACTIVE';
