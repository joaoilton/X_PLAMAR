"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { Check, Copy, Download, Pencil, X } from "lucide-react";

import { InstagramPreview } from "@/components/posts/instagram-preview";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

type PostDetail = {
  id: string;
  theme: string;
  tone: "SERIO" | "DESCONTRAIDO";
  type: "AI_IMAGE" | "REAL_PHOTO";
  status: "DRAFT" | "PENDING_APPROVAL" | "APPROVED" | "PUBLISHED";
  scheduledDate: string;
  caption: string;
  finalImageUrl: string | null;
  rejectionNote: string | null;
  likes: number | null;
  comments: number | null;
  reach: number | null;
  publishedAt: string | null;
};

export function PostDetailClient({ post }: { post: PostDetail }) {
  const router = useRouter();
  const [caption, setCaption] = useState(post.caption);
  const [scheduledDate, setScheduledDate] = useState(post.scheduledDate);
  const [busy, setBusy] = useState(false);
  const [metrics, setMetrics] = useState({
    likes: post.likes ?? "",
    comments: post.comments ?? "",
    reach: post.reach ?? "",
  });

  const editHref =
    post.type === "AI_IMAGE" ? `/posts/new/ai?postId=${post.id}` : `/posts/new/photo?postId=${post.id}`;

  async function savePatch(data: Record<string, unknown>) {
    await fetch(`/api/posts/${post.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
  }

  async function handleSubmit() {
    setBusy(true);
    try {
      await savePatch({ caption });
      const res = await fetch(`/api/posts/${post.id}/submit`, { method: "POST" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      toast.success("Enviado para aprovação.");
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Falha ao enviar.");
    } finally {
      setBusy(false);
    }
  }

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
        body: JSON.stringify({ note: "Rejeitado — revisar e reenviar." }),
      });
      toast.info("Post rejeitado e voltou para rascunho.");
      router.refresh();
    } finally {
      setBusy(false);
    }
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

  async function handleSaveMetrics() {
    setBusy(true);
    try {
      await fetch(`/api/posts/${post.id}/metrics`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(metrics),
      });
      toast.success("Métricas salvas.");
    } finally {
      setBusy(false);
    }
  }

  async function handleCopyCaption() {
    await navigator.clipboard.writeText(caption);
    toast.success("Legenda copiada!");
  }

  return (
    <div className="grid max-w-4xl gap-6 lg:grid-cols-[300px_1fr]">
      <Card className="h-fit">
        <CardContent className="pt-6">
          <InstagramPreview imageUrl={post.finalImageUrl} caption={caption} />
          <div className="mt-3 flex flex-col gap-2">
            <Button variant="outline" size="sm" render={<Link href={editHref} />}>
              <Pencil /> {post.finalImageUrl ? "Editar imagem" : "Criar imagem"}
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
          </div>
        </CardContent>
      </Card>

      <div className="flex flex-col gap-6">
        {post.rejectionNote ? (
          <Card className="border-amber-300 bg-amber-50">
            <CardContent className="pt-6 text-sm text-amber-900">
              <strong>Observação da última rejeição:</strong> {post.rejectionNote}
            </CardContent>
          </Card>
        ) : null}

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Detalhes</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="scheduledDate">Data pretendida de publicação</Label>
              <Input
                id="scheduledDate"
                type="date"
                value={scheduledDate}
                onChange={(e) => setScheduledDate(e.target.value)}
                onBlur={() =>
                  savePatch({
                    scheduledDate: scheduledDate ? new Date(scheduledDate).toISOString() : null,
                  })
                }
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between">
                <Label htmlFor="caption">Legenda</Label>
                <Button variant="ghost" size="sm" onClick={handleCopyCaption}>
                  <Copy /> Copiar
                </Button>
              </div>
              <Textarea
                id="caption"
                rows={6}
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
                onBlur={() => savePatch({ caption })}
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Ações</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-3">
            {post.status === "DRAFT" ? (
              <Button onClick={handleSubmit} disabled={busy || !post.finalImageUrl || !caption.trim()}>
                Enviar para Fila de Aprovação
              </Button>
            ) : null}
            {post.status === "PENDING_APPROVAL" ? (
              <>
                <Button variant="success" onClick={handleApprove} disabled={busy}>
                  <Check /> Aprovar
                </Button>
                <Button variant="destructive" onClick={handleReject} disabled={busy}>
                  <X /> Rejeitar / Editar
                </Button>
              </>
            ) : null}
            {post.status === "APPROVED" ? (
              <Button variant="success" onClick={handlePublish} disabled={busy}>
                <Check /> Marcar como publicado
              </Button>
            ) : null}
            {post.status === "PUBLISHED" ? (
              <p className="text-sm text-muted-foreground">
                Publicado em{" "}
                {post.publishedAt ? new Date(post.publishedAt).toLocaleDateString("pt-BR") : "—"}
              </p>
            ) : null}
          </CardContent>
        </Card>

        {post.status === "PUBLISHED" ? (
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Desempenho (preenchimento manual)</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-wrap gap-4">
              <div className="flex flex-col gap-1.5">
                <Label>Curtidas</Label>
                <Input
                  type="number"
                  min={0}
                  className="w-28"
                  value={metrics.likes}
                  onChange={(e) => setMetrics((m) => ({ ...m, likes: e.target.value }))}
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label>Comentários</Label>
                <Input
                  type="number"
                  min={0}
                  className="w-28"
                  value={metrics.comments}
                  onChange={(e) => setMetrics((m) => ({ ...m, comments: e.target.value }))}
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label>Alcance</Label>
                <Input
                  type="number"
                  min={0}
                  className="w-28"
                  value={metrics.reach}
                  onChange={(e) => setMetrics((m) => ({ ...m, reach: e.target.value }))}
                />
              </div>
              <Button variant="outline" size="sm" className="self-end" onClick={handleSaveMetrics}>
                Salvar
              </Button>
            </CardContent>
          </Card>
        ) : null}
      </div>
    </div>
  );
}
