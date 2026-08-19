"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { Check, X } from "lucide-react";

import { InstagramPreview } from "@/components/posts/instagram-preview";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export function ApprovalCard({
  post,
}: {
  post: { id: string; theme: string; caption: string; finalImageUrl: string | null; scheduledDate: string | null };
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function handleApprove() {
    setBusy(true);
    try {
      await fetch(`/api/posts/${post.id}/approve`, { method: "POST" });
      toast.success("Post aprovado — pronto para postar manualmente.");
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  async function handleReject() {
    setBusy(true);
    try {
      await fetch(`/api/posts/${post.id}/reject`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ note: "Rejeitado na fila de aprovação — revisar e reenviar." }),
      });
      toast.info("Post rejeitado e voltou para rascunho.");
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card>
      <CardContent className="flex flex-col gap-5 pt-6 sm:flex-row">
        <Link href={`/posts/${post.id}`} className="w-full shrink-0 sm:w-56">
          <InstagramPreview imageUrl={post.finalImageUrl} caption={post.caption} />
        </Link>
        <div className="flex min-w-0 flex-1 flex-col gap-2">
          <Link href={`/posts/${post.id}`} className="font-semibold text-foreground hover:underline">
            {post.theme}
          </Link>
          {post.scheduledDate ? (
            <p className="text-xs text-muted-foreground">
              Publicação pretendida: {new Date(post.scheduledDate).toLocaleDateString("pt-BR")}
            </p>
          ) : null}
          <div className="mt-auto flex gap-2 pt-2">
            <Button variant="success" size="sm" onClick={handleApprove} disabled={busy}>
              <Check /> Aprovar
            </Button>
            <Button variant="destructive" size="sm" onClick={handleReject} disabled={busy}>
              <X /> Rejeitar / Editar
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
