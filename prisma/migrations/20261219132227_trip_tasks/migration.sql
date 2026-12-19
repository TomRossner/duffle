-- AlterTable
ALTER TABLE "User" ADD COLUMN     "timeZone" TEXT;

-- CreateTable
CREATE TABLE "TripTask" (
    "id" TEXT NOT NULL,
    "tripId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "note" TEXT,
    "forEveryone" BOOLEAN NOT NULL DEFAULT true,
    "assigneeId" TEXT,
    "daysBefore" INTEGER,
    "createdById" TEXT,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "TripTask_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TripTaskCheck" (
    "id" TEXT NOT NULL,
    "taskId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "doneAt" TIMESTAMP(3),
    "remindedFor" DATE,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "TripTaskCheck_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "TripTask_tripId_idx" ON "TripTask"("tripId");

-- CreateIndex
CREATE INDEX "TripTask_assigneeId_idx" ON "TripTask"("assigneeId");

-- CreateIndex
CREATE INDEX "TripTaskCheck_userId_idx" ON "TripTaskCheck"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "TripTaskCheck_taskId_userId_key" ON "TripTaskCheck"("taskId", "userId");

-- AddForeignKey
ALTER TABLE "TripTask" ADD CONSTRAINT "TripTask_tripId_fkey" FOREIGN KEY ("tripId") REFERENCES "Trip"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TripTask" ADD CONSTRAINT "TripTask_assigneeId_fkey" FOREIGN KEY ("assigneeId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TripTask" ADD CONSTRAINT "TripTask_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TripTaskCheck" ADD CONSTRAINT "TripTaskCheck_taskId_fkey" FOREIGN KEY ("taskId") REFERENCES "TripTask"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TripTaskCheck" ADD CONSTRAINT "TripTaskCheck_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
