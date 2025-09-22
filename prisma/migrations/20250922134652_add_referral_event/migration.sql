-- CreateTable
CREATE TABLE "public"."ReferralEvent" (
    "id" SERIAL NOT NULL,
    "type" VARCHAR(50) NOT NULL,
    "referrerAddress" VARCHAR(255) NOT NULL,
    "referredAddress" VARCHAR(255) NOT NULL,
    "referralCode" VARCHAR(50) NOT NULL,
    "metadata" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ReferralEvent_pkey" PRIMARY KEY ("id")
);
