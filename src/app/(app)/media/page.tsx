import Image from "next/image";
import Link from "next/link";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";

import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { prisma } from "@/lib/prisma";

import { DeleteMediaButton } from "./delete-media-button";
import { UploadMediaButton } from "./upload-media-button";

export const dynamic = "force-dynamic";

const TYPE_LABEL: Record<string, string> = {
  UPLOAD: "Foto enviada",
  GENERATED: "Gerada por IA",
  LOGO: "Logo",
  COMPOSED: "Composição final",
};

export default async function MediaLibraryPage() {
  const assets = await prisma.mediaAsset.findMany({
    orderBy: { createdAt: "desc" },
    include: { post: { select: { id: true, theme: true } } },
  });

  const groups = new Map<string, typeof assets>();
  for (const asset of assets) {
    const key = format(asset.createdAt, "yyyy-MM-dd");
    groups.set(key, [...(groups.get(key) ?? []), asset]);
  }

  return (
    <div>
      <PageHeader
        description="Fotos reais, imagens geradas e logo usados nos posts."
        actions={<UploadMediaButton />}
      />

      {groups.size === 0 ? (
        <p className="text-sm text-muted-foreground">Nenhum arquivo enviado ainda.</p>
      ) : (
        <div className="flex flex-col gap-8">
          {Array.from(groups.entries()).map(([day, items]) => (
            <div key={day}>
              <h2 className="mb-3 text-sm font-semibold text-foreground">
                {format(new Date(`${day}T00:00:00`), "d 'de' MMMM 'de' yyyy", { locale: ptBR })}
              </h2>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-6">
                {items.map((asset) => (
                  <div
                    key={asset.id}
                    className="group relative flex flex-col gap-1.5 overflow-hidden rounded-lg border border-border bg-card"
                  >
                    <div className="relative aspect-square w-full bg-muted">
                      <Image
                        src={asset.url}
                        alt={TYPE_LABEL[asset.type]}
                        fill
                        className="object-cover"
                        unoptimized
                      />
                      <DeleteMediaButton assetId={asset.id} postTheme={asset.post?.theme} />
                    </div>
                    <div className="flex flex-col gap-1 p-2">
                      <Badge variant="secondary" className="w-fit text-[10px]">
                        {TYPE_LABEL[asset.type]}
                      </Badge>
                      {asset.post ? (
                        <Link
                          href={`/posts/${asset.post.id}`}
                          className="truncate text-[11px] text-brand-blue hover:underline"
                        >
                          {asset.post.theme}
                        </Link>
                      ) : null}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
