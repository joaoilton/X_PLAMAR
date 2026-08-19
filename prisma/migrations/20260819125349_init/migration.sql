-- CreateEnum
CREATE TYPE "Tone" AS ENUM ('SERIO', 'DESCONTRAIDO');

-- CreateEnum
CREATE TYPE "PostType" AS ENUM ('AI_IMAGE', 'REAL_PHOTO');

-- CreateEnum
CREATE TYPE "PostStatus" AS ENUM ('DRAFT', 'PENDING_APPROVAL', 'APPROVED', 'PUBLISHED');

-- CreateEnum
CREATE TYPE "PublishMode" AS ENUM ('MANUAL', 'AUTO');

-- CreateEnum
CREATE TYPE "MediaType" AS ENUM ('UPLOAD', 'GENERATED', 'LOGO', 'COMPOSED');

-- CreateEnum
CREATE TYPE "Competitor" AS ENUM ('NOVO_HORIZONTE', 'MONTE_BELO');

-- CreateEnum
CREATE TYPE "InfoSource" AS ENUM ('AUTO', 'MANUAL');

-- CreateTable
CREATE TABLE "AdminUser" (
    "id" TEXT NOT NULL,
    "username" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AdminUser_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Settings" (
    "id" TEXT NOT NULL DEFAULT 'settings',
    "logoUrl" TEXT,
    "primaryColor" TEXT NOT NULL DEFAULT '#004399',
    "secondaryColor" TEXT NOT NULL DEFAULT '#00A972',
    "defaultTone" "Tone" NOT NULL DEFAULT 'SERIO',
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Settings_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Holiday" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "month" INTEGER NOT NULL,
    "day" INTEGER NOT NULL,
    "description" TEXT,
    "suggestedAction" TEXT NOT NULL,
    "suggestedActionUpdatedAt" TIMESTAMP(3),

    CONSTRAINT "Holiday_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Post" (
    "id" TEXT NOT NULL,
    "theme" TEXT NOT NULL,
    "tone" "Tone" NOT NULL DEFAULT 'SERIO',
    "type" "PostType" NOT NULL,
    "status" "PostStatus" NOT NULL DEFAULT 'DRAFT',
    "publishMode" "PublishMode" NOT NULL DEFAULT 'MANUAL',
    "scheduledDate" TIMESTAMP(3),
    "caption" TEXT,
    "finalImageUrl" TEXT,
    "rejectionNote" TEXT,
    "holidayId" TEXT,
    "publishedAt" TIMESTAMP(3),
    "likes" INTEGER,
    "comments" INTEGER,
    "reach" INTEGER,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Post_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PostImageVariant" (
    "id" TEXT NOT NULL,
    "postId" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "selected" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PostImageVariant_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MediaAsset" (
    "id" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "type" "MediaType" NOT NULL,
    "format" TEXT,
    "postId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "MediaAsset_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CompetitorSnapshot" (
    "id" TEXT NOT NULL,
    "competitor" "Competitor" NOT NULL,
    "fetchedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "fuelPriceInfo" TEXT,
    "promotions" TEXT,
    "googleRating" DOUBLE PRECISION,
    "googleReviewCount" INTEGER,
    "source" "InfoSource" NOT NULL,
    "note" TEXT,
    "sourceUrls" TEXT[] DEFAULT ARRAY[]::TEXT[],

    CONSTRAINT "CompetitorSnapshot_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MarketTrend" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "source" "InfoSource" NOT NULL DEFAULT 'AUTO',
    "fetchedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "MarketTrend_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "AdminUser_username_key" ON "AdminUser"("username");

-- CreateIndex
CREATE INDEX "Holiday_month_day_idx" ON "Holiday"("month", "day");

-- CreateIndex
CREATE INDEX "Post_status_idx" ON "Post"("status");

-- CreateIndex
CREATE INDEX "Post_scheduledDate_idx" ON "Post"("scheduledDate");

-- CreateIndex
CREATE INDEX "CompetitorSnapshot_competitor_fetchedAt_idx" ON "CompetitorSnapshot"("competitor", "fetchedAt");

-- AddForeignKey
ALTER TABLE "Post" ADD CONSTRAINT "Post_holidayId_fkey" FOREIGN KEY ("holidayId") REFERENCES "Holiday"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PostImageVariant" ADD CONSTRAINT "PostImageVariant_postId_fkey" FOREIGN KEY ("postId") REFERENCES "Post"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MediaAsset" ADD CONSTRAINT "MediaAsset_postId_fkey" FOREIGN KEY ("postId") REFERENCES "Post"("id") ON DELETE SET NULL ON UPDATE CASCADE;
