-- AlterTable
ALTER TABLE "Project" ADD COLUMN     "latitude" DECIMAL(10,7),
ADD COLUMN     "locationRadius" INTEGER NOT NULL DEFAULT 200,
ADD COLUMN     "longitude" DECIMAL(10,7);
