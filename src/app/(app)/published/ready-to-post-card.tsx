"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { Check, Copy, Download } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export function ReadyToPostCard({
  post,
}: {
  post: { id: string; theme: string; caption: string; finalImageUrl: string | null };
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function handleCopy() {
    await navigator.clipboard.writeText(post.caption);
    toast.success("Legenda copiada!");
  }

  async function handlePublish() {
    setBusy(true);
    try {
      await fetch(`/api/posts/${post.id}/publish`, { method: "POST" });
      toast.success("Marcado como publicado!");
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card>
      <CardContent className="flex flex-col gap-4 pt-6 sm:flex-row sm:items-center">
        <Link
          href={`/posts/${post.id}`}
          className="relative aspect-square w-full shrink-0 overflow-hidden rounded-lg border border-border sm:w-28"
        >
          {post.finalImageUrl ? (
            <Image src={post.finalImageUrl} alt={post.theme} fill className="object-cover" unoptimized />
          ) : null}
        </Link>
        <div className="min-w-0 flex-1">
          <Link href={`/posts/${post.id}`} className="font-medium text-foreground hover:underline">
            {post.theme}
          </Link>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm" onClick={handleCopy}>
            <Copy /> Copiar legenda
          </Button>
          {post.finalImageUrl ? (
            <Button
              variant="outline"
              size="sm"
              render={<a href={post.finalImageUrl} download target="_blank" rel="noreferrer" />}
            >
              <Download /> Baixar imagem
            </Button>
          ) : null}
          <Button variant="success" size="sm" onClick={handlePublish} disabled={busy}>
            <Check /> Marcar como publicado
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
