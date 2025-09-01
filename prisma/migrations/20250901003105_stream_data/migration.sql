-- CreateTable
CREATE TABLE "public"."ProcessedStream" (
    "id" TEXT NOT NULL,
    "streamId" TEXT NOT NULL,
    "fromAddress" TEXT NOT NULL,
    "toAddress" TEXT,
    "amount" TEXT NOT NULL,
    "tokenAddress" TEXT NOT NULL,
    "txHash" TEXT NOT NULL,
    "chainId" INTEGER NOT NULL,
    "timestamp" TIMESTAMP(3) NOT NULL,
    "startTime" TIMESTAMP(3) NOT NULL,
    "endTime" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ProcessedStream_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."TierUpgrade" (
    "id" TEXT NOT NULL,
    "userAddress" TEXT NOT NULL,
    "oldTier" TEXT NOT NULL,
    "newTier" TEXT NOT NULL,
    "triggerStreamId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "TierUpgrade_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "ProcessedStream_streamId_key" ON "public"."ProcessedStream"("streamId");
