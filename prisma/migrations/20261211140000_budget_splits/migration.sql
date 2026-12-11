-- AlterTable
ALTER TABLE "BudgetTable" ADD COLUMN     "splitType" "SplitType" NOT NULL DEFAULT 'EQUAL';

-- AlterTable
ALTER TABLE "BudgetRow" ADD COLUMN     "splitType" "SplitType";

-- CreateTable
CREATE TABLE "BudgetTableShare" (
    "id" TEXT NOT NULL,
    "tableId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "percent" DECIMAL(6,2),

    CONSTRAINT "BudgetTableShare_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "BudgetRowShare" (
    "id" TEXT NOT NULL,
    "rowId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "amount" DECIMAL(12,2),
    "percent" DECIMAL(6,2),

    CONSTRAINT "BudgetRowShare_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "BudgetTableShare_userId_idx" ON "BudgetTableShare"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "BudgetTableShare_tableId_userId_key" ON "BudgetTableShare"("tableId", "userId");

-- CreateIndex
CREATE INDEX "BudgetRowShare_userId_idx" ON "BudgetRowShare"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "BudgetRowShare_rowId_userId_key" ON "BudgetRowShare"("rowId", "userId");

-- AddForeignKey
ALTER TABLE "BudgetTableShare" ADD CONSTRAINT "BudgetTableShare_tableId_fkey" FOREIGN KEY ("tableId") REFERENCES "BudgetTable"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "BudgetTableShare" ADD CONSTRAINT "BudgetTableShare_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "BudgetRowShare" ADD CONSTRAINT "BudgetRowShare_rowId_fkey" FOREIGN KEY ("rowId") REFERENCES "BudgetRow"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "BudgetRowShare" ADD CONSTRAINT "BudgetRowShare_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
