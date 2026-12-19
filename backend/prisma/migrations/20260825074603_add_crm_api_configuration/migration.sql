-- CreateEnum
CREATE TYPE "CrmHttpMethod" AS ENUM ('GET', 'POST');

-- AlterTable
ALTER TABLE "CrmConnection" ADD COLUMN     "addressField" TEXT,
ADD COLUMN     "clientEndpoint" TEXT,
ADD COLUMN     "clientHttpMethod" "CrmHttpMethod" NOT NULL DEFAULT 'GET',
ADD COLUMN     "clientIdField" TEXT,
ADD COLUMN     "clientPageParameter" TEXT,
ADD COLUMN     "clientPageSizeParameter" TEXT,
ADD COLUMN     "clientResponsePath" TEXT,
ADD COLUMN     "emailField" TEXT,
ADD COLUMN     "firstNameField" TEXT,
ADD COLUMN     "lastNameField" TEXT,
ADD COLUMN     "phoneField" TEXT,
ADD COLUMN     "projectField" TEXT,
ADD COLUMN     "unitNumberField" TEXT;

-- CreateIndex
CREATE INDEX "CrmConnection_provider_idx" ON "CrmConnection"("provider");
