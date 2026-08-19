"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import Cropper, { type Area } from "react-easy-crop";
import { toast } from "sonner";
import { Sparkles, Upload } from "lucide-react";

import { InstagramPreview } from "@/components/posts/instagram-preview";
import { PostBasicsFields, type PostBasics } from "@/components/posts/post-basics-fields";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { composeFinalImage, type CropPixels } from "@/lib/canvas-compose";
import { INSTAGRAM_FORMATS, type InstagramFormat } from "@/lib/instagram-formats";
import { cn } from "@/lib/utils";

type Upload = { id: string; url: string };

type InitialPost = {
  id: string;
  theme: string;
  tone: "SERIO" | "DESCONTRAIDO";
  scheduledDate: string;
  caption: string;
  finalImageUrl: string | null;
  uploads: Upload[];
} | null;

export function PhotoPersonalizationFlow({ initialPost }: { initialPost: InitialPost }) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [postId, setPostId] = useState<string | null>(initialPost?.id ?? null);
  const [basics, setBasics] = useState<PostBasics>({
    theme: initialPost?.theme ?? "",
    tone: initialPost?.tone ?? "SERIO",
    scheduledDate: initialPost?.scheduledDate ?? "",
  });
  const [uploads, setUploads] = useState<Upload[]>(initialPost?.uploads ?? []);
  const [uploading, setUploading] = useState(false);
  const [selectedPhoto, setSelectedPhoto] = useState<string | null>(
    initialPost?.uploads[0]?.url ?? null,
  );

  const [format, setFormat] = useState<InstagramFormat>("square");
  const [overlayText, setOverlayText] = useState("");
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [cropPixels, setCropPixels] = useState<CropPixels | null>(null);
  const [applying, setApplying] = useState(false);
  const [finalImageUrl, setFinalImageUrl] = useState<string | null>(
    initialPost?.finalImageUrl ?? null,
  );

  const [photoNotes, setPhotoNotes] = useState("");
  const [caption, setCaption] = useState(initialPost?.caption ?? "");
  const [captionLoading, setCaptionLoading] = useState(false);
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
        type: "REAL_PHOTO",
        scheduledDate: basics.scheduledDate ? new Date(basics.scheduledDate).toISOString() : null,
      }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error ?? "Falha ao criar post.");
    setPostId(data.post.id);
    router.replace(`/posts/new/photo?postId=${data.post.id}`);
    return data.post.id as string;
  }

  async function handleFilesSelected(files: FileList | null) {
    if (!files || files.length === 0) return;
    setUploading(true);
    try {
      const id = await ensurePost();
      const newUploads: Upload[] = [];
      for (const file of Array.from(files)) {
        const formData = new FormData();
        formData.append("file", file);
        formData.append("type", "UPLOAD");
        formData.append("postId", id);
        const res = await fetch("/api/upload", { method: "POST", body: formData });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error ?? "Falha ao enviar foto.");
        newUploads.push({ id: data.mediaAsset.id, url: data.url });
      }
      setUploads((prev) => [...newUploads, ...prev]);
      if (!selectedPhoto) setSelectedPhoto(newUploads[0]?.url ?? null);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Erro inesperado.");
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  }

  async function handleApply() {
    if (!postId || !selectedPhoto || !cropPixels) {
      toast.error("Escolha uma foto e ajuste o enquadramento antes de aplicar.");
      return;
    }
    setApplying(true);
    try {
      const blob = await composeFinalImage({
        imageSrc: selectedPhoto,
        cropPixels,
        format,
        overlayText,
      });
      const formData = new FormData();
      formData.append("file", blob, "composed.png");
      formData.append("postId", postId);
      formData.append("format", format);
      const res = await fetch("/api/photo/compose", { method: "POST", body: formData });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Falha ao salvar imagem final.");
      setFinalImageUrl(data.url);
      toast.success("Imagem final aplicada!");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Erro inesperado.");
    } finally {
      setApplying(false);
    }
  }

  async function handleGenerateCaption() {
    setCaptionLoading(true);
    try {
      const res = await fetch("/api/ai/generate-caption", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          theme: basics.theme,
          tone: basics.tone,
          extraNotes: photoNotes || undefined,
        }),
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
      toast.error("Envie uma foto antes de salvar.");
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

  const aspect = INSTAGRAM_FORMATS[format].width / INSTAGRAM_FORMATS[format].height;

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
          <CardTitle className="text-base">2. Enviar foto</CardTitle>
          <Button variant="outline" onClick={() => fileInputRef.current?.click()} disabled={uploading}>
            <Upload /> {uploading ? "Enviando..." : "Enviar foto(s)"}
          </Button>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp"
            multiple
            hidden
            onChange={(e) => handleFilesSelected(e.target.files)}
          />
        </CardHeader>
        <CardContent>
          {uploads.length === 0 ? (
            <p className="text-sm text-muted-foreground">Nenhuma foto enviada ainda.</p>
          ) : (
            <div className="grid grid-cols-3 gap-3 sm:grid-cols-5">
              {uploads.map((u) => (
                <button
                  key={u.id}
                  type="button"
                  onClick={() => setSelectedPhoto(u.url)}
                  className={cn(
                    "relative aspect-square overflow-hidden rounded-lg border-2",
                    selectedPhoto === u.url ? "border-brand-green" : "border-transparent",
                  )}
                >
                  <Image src={u.url} alt="Foto enviada" fill className="object-cover" unoptimized />
                </button>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {selectedPhoto ? (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">3. Ajustar e aplicar identidade visual</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <div className="flex gap-2">
              {(Object.entries(INSTAGRAM_FORMATS) as [InstagramFormat, (typeof INSTAGRAM_FORMATS)[InstagramFormat]][]).map(
                ([key, cfg]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setFormat(key)}
                    className={cn(
                      "rounded-lg border px-3 py-1.5 text-sm font-medium",
                      format === key
                        ? "border-brand-blue bg-brand-blue/5 text-brand-blue"
                        : "border-border text-muted-foreground hover:bg-muted",
                    )}
                  >
                    {cfg.label}
                  </button>
                ),
              )}
            </div>

            <div
              className="relative w-full overflow-hidden rounded-lg bg-muted"
              style={{ height: 360 }}
            >
              <Cropper
                image={selectedPhoto}
                crop={crop}
                zoom={zoom}
                aspect={aspect}
                onCropChange={setCrop}
                onZoomChange={setZoom}
                onCropComplete={(_area: Area, areaPixels: Area) => setCropPixels(areaPixels)}
              />
            </div>

            <div className="flex items-center gap-3">
              <Label className="w-16 shrink-0 text-xs">Zoom</Label>
              <input
                type="range"
                min={1}
                max={3}
                step={0.05}
                value={zoom}
                onChange={(e) => setZoom(Number(e.target.value))}
                className="w-full accent-[#004399]"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="overlayText">Texto de destaque (opcional)</Label>
              <Input
                id="overlayText"
                placeholder="Ex: Troca de óleo com 10% de desconto"
                value={overlayText}
                onChange={(e) => setOverlayText(e.target.value)}
                maxLength={60}
              />
            </div>

            <Button onClick={handleApply} disabled={applying} className="self-start">
              {applying ? "Aplicando..." : "Aplicar e salvar imagem final"}
            </Button>
          </CardContent>
        </Card>
      ) : null}

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-base">4. Legenda</CardTitle>
          <Button variant="outline" onClick={handleGenerateCaption} disabled={captionLoading}>
            <Sparkles /> {captionLoading ? "Gerando..." : "Gerar legenda com IA"}
          </Button>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="photoNotes">O que aparece na foto (para ajudar a IA)</Label>
            <Input
              id="photoNotes"
              placeholder="Ex: fachada do posto de manhã, com as bombas visíveis"
              value={photoNotes}
              onChange={(e) => setPhotoNotes(e.target.value)}
            />
          </div>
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
          disabled={submitting || !finalImageUrl || !caption.trim()}
        >
          {submitting ? "Enviando..." : "Enviar para Fila de Aprovação"}
        </Button>
      </div>
    </div>

      <div className="lg:sticky lg:top-24">
        <InstagramPreview
          imageUrl={finalImageUrl ?? selectedPhoto}
          caption={caption}
          aspect={format === "story" ? "story" : "square"}
        />
      </div>
    </div>
  );
}
