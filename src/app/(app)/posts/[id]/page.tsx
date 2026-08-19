import { notFound } from "next/navigation";

import { PageHeader } from "@/components/layout/page-header";
import { StatusBadge } from "@/components/posts/status-badge";
import { prisma } from "@/lib/prisma";

import { PostDetailClient } from "./post-detail-client";

export default async function PostDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const post = await prisma.post.findUnique({
    where: { id },
    include: { holiday: true },
  });

  if (!post) notFound();

  return (
    <div>
      <PageHeader
        title={post.theme}
        description={`Criado em ${post.createdAt.toLocaleDateString("pt-BR")}${post.holiday ? ` · vinculado a ${post.holiday.name}` : ""}`}
        actions={<StatusBadge status={post.status} className="text-sm" />}
      />
      <PostDetailClient
        post={{
          id: post.id,
          theme: post.theme,
          tone: post.tone,
          type: post.type,
          status: post.status,
          scheduledDate: post.scheduledDate?.toISOString().slice(0, 10) ?? "",
          caption: post.caption ?? "",
          finalImageUrl: post.finalImageUrl,
          rejectionNote: post.rejectionNote,
          likes: post.likes,
          comments: post.comments,
          reach: post.reach,
          publishedAt: post.publishedAt?.toISOString() ?? null,
        }}
      />
    </div>
  );
}
