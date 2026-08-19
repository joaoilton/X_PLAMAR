"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { Check, Sparkles } from "lucide-react";

import { InstagramPreview } from "@/components/posts/instagram-preview";
import { PostBasicsFields, type PostBasics } from "@/components/posts/post-basics-fields";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

type Variant = { id: string; url: string; selected: boolean };

type InitialPost = {
  id: string;
  theme: string;
  tone: "SERIO" | "DESCONTRAIDO";
  scheduledDate: string;
  caption: string;
  finalImageUrl: string | null;
  variants: Variant[];
} | null;

export function AiGenerationFlow({ initialPost }: { initialPost: InitialPost }) {
  const router = useRouter();
  const [postId, setPostId] = useState<string | null>(initialPost?.id ?? null);
  const [basics, setBasics] = useState<PostBasics>({
    theme: initialPost?.theme ?? "",
    tone: initialPost?.tone ?? "SERIO",
    scheduledDate: initialPost?.scheduledDate ?? "",
  });
  const [variants, setVariants] = useState<Variant[]>(initialPost?.variants ?? []);
  const [selectedVariantId, setSelectedVariantId] = useState<string | null>(
    initialPost?.variants.find((v) => v.selected)?.id ?? null,
  );
  const [caption, setCaption] = useState(initialPost?.caption ?? "");
  const [generating, setGenerating] = useState(false);
  const [captionLoading, setCaptionLoading] = useState(false);
  const [selecting, setSelecting] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  async function ensurePost(): Promise<string> {
    if (postId) return postId;
    if (!basics.theme.trim()) {
      throw new Error("Descreva o tema do post.");
    }
    const res = await fetch("/api/posts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        theme: basics.theme,
        tone: basics.tone,
        type: "AI_IMAGE",
        scheduledDate: basics.scheduledDate ? new Date(basics.scheduledDate).toISOString() : null,
      }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error ?? "Falha ao criar post.");
    setPostId(data.post.id);
    router.replace(`/posts/new/ai?postId=${data.post.id}`);
    return data.post.id as string;
  }

  async function handleGenerate() {
    setGenerating(true);
    try {
      const id = await ensurePost();
      const res = await fetch("/api/ai/generate-image", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ postId: id, theme: basics.theme, tone: basics.tone }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Falha ao gerar imagens.");
      setVariants((prev) => [...prev, ...data.variants]);
      toast.success("Imagens geradas! Escolha a que preferir.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Erro inesperado.");
    } finally {
      setGenerating(false);
    }
  }

  async function handleSelectVariant(variant: Variant) {
    if (!postId) return;
    setSelecting(true);
    try {
      const res = await fetch("/api/ai/select-variant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ postId, variantId: variant.id }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Falha ao selecionar variação.");
      setSelectedVariantId(variant.id);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Erro inesperado.");
    } finally {
      setSelecting(false);
    }
  }

  async function handleGenerateCaption() {
    setCaptionLoading(true);
    try {
      const res = await fetch("/api/ai/generate-caption", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ theme: basics.theme, tone: basics.tone }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Falha ao gerar legenda.");
      setCaption(data.caption);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Erro inesperado.");
    } finally {
      setCaptionLoading(false);
    }
  }

  async function saveCaption() {
    if (!postId) return;
    await fetch(`/api/posts/${postId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ caption }),
    });
  }

  async function handleSaveDraft() {
    if (!postId) {
      toast.error("Gere ao menos uma imagem antes de salvar.");
      return;
    }
    await saveCaption();
    toast.success("Post salvo como rascunho.");
    router.push("/calendar");
  }

  async function handleSubmitForApproval() {
    if (!postId) return;
    setSubmitting(true);
    try {
      await saveCaption();
      const res = await fetch(`/api/posts/${postId}/submit`, { method: "POST" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Falha ao enviar para aprovação.");
      toast.success("Post enviado para a fila de aprovação!");
      router.push("/approval");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Erro inesperado.");
    } finally {
      setSubmitting(false);
    }
  }

  const selectedImageUrl = variants.find((v) => v.id === selectedVariantId)?.url ?? null;

  return (
    <div className="grid max-w-6xl gap-6 lg:grid-cols-[1.3fr_1fr] lg:items-start">
      <div className="flex flex-col gap-6">
        <Card>
        <CardHeader>
          <CardTitle className="text-base">1. Tema do post</CardTitle>
        </CardHeader>
        <CardContent>
          <PostBasicsFields value={basics} onChange={setBasics} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-base">2. Gerar imagens</CardTitle>
          <Button onClick={handleGenerate} disabled={generating}>
            <Sparkles /> {generating ? "Gerando..." : variants.length ? "Gerar mais variações" : "Gerar imagens"}
          </Button>
        </CardHeader>
        <CardContent>
          {variants.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              Nenhuma imagem gerada ainda. Clique em &ldquo;Gerar imagens&rdquo; para criar 3
              variações com a identidade visual do posto.
            </p>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {variants.map((variant) => (
                <button
                  key={variant.id}
                  type="button"
                  disabled={selecting}
                  onClick={() => handleSelectVariant(variant)}
                  className={cn(
                    "relative aspect-square overflow-hidden rounded-lg border-2 transition-colors",
                    selectedVariantId === variant.id
                      ? "border-brand-green"
                      : "border-transparent hover:border-border",
                  )}
                >
                  <Image
                    src={variant.url}
                    alt="Variação gerada"
                    fill
                    className="object-cover"
                    unoptimized
                  />
                  {selectedVariantId === variant.id ? (
                    <span className="absolute top-1.5 right-1.5 flex size-6 items-center justify-center rounded-full bg-success text-success-foreground">
                      <Check className="size-4" />
                    </span>
                  ) : null}
                </button>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-base">3. Legenda</CardTitle>
          <Button variant="outline" onClick={handleGenerateCaption} disabled={captionLoading}>
            <Sparkles /> {captionLoading ? "Gerando..." : "Gerar legenda com IA"}
          </Button>
        </CardHeader>
        <CardContent>
          <Textarea
            rows={6}
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            onBlur={saveCaption}
            placeholder="A legenda sugerida pela IA aparecerá aqui — edite como quiser."
          />
        </CardContent>
      </Card>

      <div className="flex flex-wrap gap-3">
        <Button variant="outline" onClick={handleSaveDraft}>
          Salvar como rascunho
        </Button>
        <Button
          variant="success"
          onClick={handleSubmitForApproval}
          disabled={submitting || !selectedVariantId || !caption.trim()}
        >
          {submitting ? "Enviando..." : "Enviar para Fila de Aprovação"}
        </Button>
      </div>
    </div>

      <div className="lg:sticky lg:top-24">
        <InstagramPreview imageUrl={selectedImageUrl} caption={caption} />
      </div>
    </div>
  );
}
