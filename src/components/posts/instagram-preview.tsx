import Image from "next/image";
import { Bookmark, Heart, MessageCircle, Send } from "lucide-react";

import { LogoBadge } from "@/components/brand/logo-badge";
import { cn } from "@/lib/utils";

const IG_HANDLE = "@postoneopolis";

export function InstagramPreview({
  imageUrl,
  caption,
  aspect = "square",
  className,
}: {
  imageUrl: string | null;
  caption: string;
  aspect?: "square" | "story";
  className?: string;
}) {
  return (
    <div className={cn("overflow-hidden rounded-2xl border border-border bg-card", className)}>
      <div className="flex items-center gap-2.5 px-3.5 py-3">
        <LogoBadge className="size-7 rounded-full" />
        <span className="text-[13px] font-bold text-foreground">{IG_HANDLE}</span>
      </div>

      <div
        className={cn(
          "relative w-full bg-muted",
          aspect === "story" ? "aspect-[9/16]" : "aspect-square",
        )}
      >
        {imageUrl ? (
          <Image src={imageUrl} alt="Pré-visualização do post" fill className="object-cover" unoptimized />
        ) : (
          <div className="flex h-full items-center justify-center px-6 text-center text-xs text-muted-foreground">
            A pré-visualização da imagem aparece aqui
          </div>
        )}
      </div>

      <div className="flex items-center gap-3.5 px-3.5 py-3 text-foreground">
        <Heart className="size-[22px]" />
        <MessageCircle className="size-[22px]" />
        <Send className="size-[22px]" />
        <Bookmark className="ml-auto size-[22px]" />
      </div>

      <div className="px-3.5 pb-4 text-[13px] leading-snug text-foreground">
        <span className="font-bold">{IG_HANDLE}</span>{" "}
        <span className="whitespace-pre-wrap text-muted-foreground">
          {caption || "Escreva a legenda para ver a prévia aqui."}
        </span>
      </div>
    </div>
  );
}
