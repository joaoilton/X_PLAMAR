import { PageHeader } from "@/components/layout/page-header";
import { prisma } from "@/lib/prisma";

import { AiGenerationFlow } from "./ai-generation-flow";

export default async function GenerateAiImagePage({
  searchParams,
}: {
  searchParams: Promise<{ postId?: string }>;
}) {
  const { postId } = await searchParams;

  const post = postId
    ? await prisma.post.findUnique({
        where: { id: postId },
        include: { variants: { orderBy: { createdAt: "asc" } } },
      })
    : null;

  return (
    <div>
      <PageHeader
        description="Gere variações de arte para o Instagram a partir de um tema."
      />
      <AiGenerationFlow
        initialPost={
          post
            ? {
                id: post.id,
                theme: post.theme,
                tone: post.tone,
                scheduledDate: post.scheduledDate?.toISOString().slice(0, 10) ?? "",
                caption: post.caption ?? "",
                finalImageUrl: post.finalImageUrl,
                variants: post.variants.map((v) => ({
                  id: v.id,
                  url: v.url,
                  selected: v.selected,
                })),
              }
            : null
        }
      />
    </div>
  );
}
