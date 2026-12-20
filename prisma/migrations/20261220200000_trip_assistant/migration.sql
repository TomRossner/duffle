-- CreateEnum
CREATE TYPE "AssistantStatus" AS ENUM ('RUNNING', 'READY', 'APPLIED', 'DISCARDED', 'FAILED');

-- CreateTable
CREATE TABLE "AssistantRequest" (
    "id" TEXT NOT NULL,
    "tripId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "runId" TEXT,
    "request" TEXT NOT NULL,
    "summary" TEXT,
    "operations" JSONB NOT NULL DEFAULT '[]',
    "applied" INTEGER[] DEFAULT ARRAY[]::INTEGER[],
    "status" "AssistantStatus" NOT NULL DEFAULT 'RUNNING',
    "locale" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AssistantRequest_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "AssistantRequest_runId_key" ON "AssistantRequest"("runId");

-- CreateIndex
CREATE INDEX "AssistantRequest_tripId_createdAt_idx" ON "AssistantRequest"("tripId", "createdAt");

-- AddForeignKey
ALTER TABLE "AssistantRequest" ADD CONSTRAINT "AssistantRequest_tripId_fkey" FOREIGN KEY ("tripId") REFERENCES "Trip"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AssistantRequest" ADD CONSTRAINT "AssistantRequest_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AssistantRequest" ADD CONSTRAINT "AssistantRequest_runId_fkey" FOREIGN KEY ("runId") REFERENCES "PlanRun"("id") ON DELETE SET NULL ON UPDATE CASCADE;
