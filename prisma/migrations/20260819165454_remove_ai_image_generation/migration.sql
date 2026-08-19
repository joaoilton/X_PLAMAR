-- AlterEnum
BEGIN;
CREATE TYPE "MediaType_new" AS ENUM ('UPLOAD', 'LOGO');
ALTER TABLE "MediaAsset" ALTER COLUMN "type" TYPE "MediaType_new" USING ("type"::text::"MediaType_new");
ALTER TYPE "MediaType" RENAME TO "MediaType_old";
ALTER TYPE "MediaType_new" RENAME TO "MediaType";
DROP TYPE "public"."MediaType_old";
COMMIT;

-- DropForeignKey
ALTER TABLE "PostImageVariant" DROP CONSTRAINT "PostImageVariant_postId_fkey";

-- AlterTable
ALTER TABLE "Post" DROP COLUMN "type";

-- DropTable
DROP TABLE "PostImageVariant";

-- DropEnum
DROP TYPE "PostType";
