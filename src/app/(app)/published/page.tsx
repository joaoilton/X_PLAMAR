import Image from "next/image";
import Link from "next/link";

import { PageHeader } from "@/components/layout/page-header";
import { Card, CardContent } from "@/components/ui/card";
import { prisma } from "@/lib/prisma";

import { ReadyToPostCard } from "./ready-to-post-card";

export const dynamic = "force-dynamic";

export default async function PublishedPage() {
  const [ready, published] = await Promise.all([
    prisma.post.findMany({ where: { status: "APPROVED" }, orderBy: { updatedAt: "desc" } }),
    prisma.post.findMany({ where: { status: "PUBLISHED" }, orderBy: { publishedAt: "desc" } }),
  ]);

  return (
    <div className="flex flex-col gap-10">
      <div>
        <PageHeader
          description="Posts aprovados prontos para postar manualmente, e o histórico do que já foi publicado."
        />

        <h2 className="mb-3 text-sm font-semibold text-foreground">
          Aprovados — prontos para postar manualmente
        </h2>
        {ready.length === 0 ? (
          <p className="text-sm text-muted-foreground">Nenhum post aprovado aguardando publicação.</p>
        ) : (
          <div className="flex max-w-3xl flex-col gap-3">
            {ready.map((post) => (
              <ReadyToPostCard
                key={post.id}
                post={{
                  id: post.id,
                  theme: post.theme,
                  caption: post.caption ?? "",
                  finalImageUrl: post.finalImageUrl,
                }}
              />
            ))}
          </div>
        )}
      </div>

      <div>
        <h2 className="mb-3 text-sm font-semibold text-foreground">Histórico de publicados</h2>
        {published.length === 0 ? (
          <p className="text-sm text-muted-foreground">Nenhum post publicado ainda.</p>
        ) : (
          <div className="grid max-w-4xl gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {published.map((post) => (
              <Link
                key={post.id}
                href={`/posts/${post.id}`}
                className="flex flex-col gap-2 rounded-lg border border-border bg-card p-3 hover:bg-muted"
              >
                <div className="relative aspect-square w-full overflow-hidden rounded-md">
                  {post.finalImageUrl ? (
                    <Image src={post.finalImageUrl} alt={post.theme} fill className="object-cover" unoptimized />
                  ) : null}
                </div>
                <p className="truncate text-sm font-medium text-foreground">{post.theme}</p>
                <p className="text-xs text-muted-foreground">
                  Publicado em {post.publishedAt?.toLocaleDateString("pt-BR")}
                </p>
                {post.likes || post.comments || post.reach ? (
                  <p className="text-xs text-muted-foreground">
                    {post.likes ?? 0} curtidas · {post.comments ?? 0} comentários · {post.reach ?? 0}{" "}
                    alcance
                  </p>
                ) : (
                  <p className="text-xs text-muted-foreground/70">Desempenho não preenchido</p>
                )}
              </Link>
            ))}
          </div>
        )}
      </div>

      <Card className="max-w-3xl">
        <CardContent className="pt-6 text-sm text-muted-foreground">
          Dica: abra um post publicado para registrar curtidas, comentários e alcance manualmente.
        </CardContent>
      </Card>
    </div>
  );
}
