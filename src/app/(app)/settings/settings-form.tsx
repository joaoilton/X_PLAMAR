"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { toast } from "sonner";
import { Upload } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export function SettingsForm({
  initialLogoUrl,
  initialDefaultTone,
}: {
  initialLogoUrl: string | null;
  initialDefaultTone: "SERIO" | "DESCONTRAIDO";
}) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [logoUrl, setLogoUrl] = useState(initialLogoUrl);
  const [defaultTone, setDefaultTone] = useState(initialDefaultTone);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  async function handleLogoUpload(files: FileList | null) {
    const file = files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("type", "LOGO");
      const uploadRes = await fetch("/api/upload", { method: "POST", body: formData });
      const uploadData = await uploadRes.json();
      if (!uploadRes.ok) throw new Error(uploadData.error ?? "Falha ao enviar logo.");

      const settingsRes = await fetch("/api/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ logoUrl: uploadData.url }),
      });
      if (!settingsRes.ok) throw new Error("Falha ao salvar logo.");

      setLogoUrl(uploadData.url);
      toast.success("Logo atualizada.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Erro inesperado.");
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  }

  async function handleSaveTone() {
    setSaving(true);
    try {
      const res = await fetch("/api/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ defaultTone }),
      });
      if (!res.ok) throw new Error("Falha ao salvar.");
      toast.success("Preferência salva.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Erro inesperado.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="flex max-w-xl flex-col gap-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Identidade visual</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <div className="flex items-center gap-4">
            <div className="flex size-20 items-center justify-center overflow-hidden rounded-lg border border-dashed border-border bg-muted">
              {logoUrl ? (
                <Image src={logoUrl} alt="Logo" width={80} height={80} className="object-contain" unoptimized />
              ) : (
                <span className="text-xs text-muted-foreground">Sem logo</span>
              )}
            </div>
            <div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => fileInputRef.current?.click()}
                disabled={uploading}
              >
                <Upload /> {uploading ? "Enviando..." : "Enviar logo"}
              </Button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp"
                hidden
                onChange={(e) => handleLogoUpload(e.target.files)}
              />
              <p className="mt-1 text-xs text-muted-foreground">PNG com fundo transparente funciona melhor.</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="flex items-center gap-2 text-sm text-muted-foreground">
              <span className="size-4 rounded bg-brand-blue" /> Azul #004399
            </span>
            <span className="flex items-center gap-2 text-sm text-muted-foreground">
              <span className="size-4 rounded bg-brand-green" /> Verde #00A972
            </span>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Tom de voz padrão</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          <div className="flex gap-2">
            {(
              [
                { key: "SERIO", label: "Sério / institucional" },
                { key: "DESCONTRAIDO", label: "Descontraído" },
              ] as const
            ).map((opt) => (
              <button
                key={opt.key}
                type="button"
                onClick={() => setDefaultTone(opt.key)}
                className={cn(
                  "flex-1 rounded-lg border px-3 py-2 text-sm font-medium transition-colors",
                  defaultTone === opt.key
                    ? "border-brand-blue bg-brand-blue/5 text-brand-blue"
                    : "border-border text-muted-foreground hover:bg-muted",
                )}
              >
                {opt.label}
              </button>
            ))}
          </div>
          <Button size="sm" className="self-start" onClick={handleSaveTone} disabled={saving}>
            {saving ? "Salvando..." : "Salvar preferência"}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
