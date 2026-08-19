import { PageHeader } from "@/components/layout/page-header";
import { prisma } from "@/lib/prisma";

import { ApprovalCard } from "./approval-card";

export const dynamic = "force-dynamic";

export default async function ApprovalQueuePage() {
  const posts = await prisma.post.findMany({
    where: { status: "PENDING_APPROVAL" },
    orderBy: { scheduledDate: "asc" },
  });

  return (
    <div>
      <PageHeader
        description="Nada é publicado sem sua aprovação explícita aqui."
      />

      {posts.length === 0 ? (
        <p className="text-sm text-muted-foreground">Nenhum post aguardando aprovação no momento.</p>
      ) : (
        <div className="flex max-w-3xl flex-col gap-4">
          {posts.map((post) => (
            <ApprovalCard
              key={post.id}
              post={{
                id: post.id,
                theme: post.theme,
                caption: post.caption ?? "",
                finalImageUrl: post.finalImageUrl,
                scheduledDate: post.scheduledDate?.toISOString() ?? null,
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
}
