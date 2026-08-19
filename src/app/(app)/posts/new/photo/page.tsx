import { PageHeader } from "@/components/layout/page-header";
import { prisma } from "@/lib/prisma";

import { PhotoPersonalizationFlow } from "./photo-personalization-flow";

export default async function PersonalizePhotoPage({
  searchParams,
}: {
  searchParams: Promise<{ postId?: string }>;
}) {
  const { postId } = await searchParams;

  const post = postId
    ? await prisma.post.findUnique({
        where: { id: postId },
        include: { mediaAssets: { orderBy: { createdAt: "desc" } } },
      })
    : null;

  return (
    <div>
      <PageHeader
        description="Envie uma foto real do posto e aplique a identidade visual da marca."
      />
      <PhotoPersonalizationFlow
        initialPost={
          post
            ? {
                id: post.id,
                theme: post.theme,
                tone: post.tone,
                scheduledDate: post.scheduledDate?.toISOString().slice(0, 10) ?? "",
                caption: post.caption ?? "",
                finalImageUrl: post.finalImageUrl,
                uploads: post.mediaAssets
                  .filter((m) => m.type === "UPLOAD")
                  .map((m) => ({ id: m.id, url: m.url })),
              }
            : null
        }
      />
    </div>
  );
}
