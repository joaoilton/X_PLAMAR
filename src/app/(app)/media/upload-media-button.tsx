"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { toast } from "sonner";
import { Upload } from "lucide-react";

import { Button } from "@/components/ui/button";

export function UploadMediaButton() {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  async function handleChange(event: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? []);
    event.target.value = "";
    if (files.length === 0) return;

    setUploading(true);
    let successCount = 0;
    let failCount = 0;

    for (const file of files) {
      try {
        const formData = new FormData();
        formData.append("file", file);
        formData.append("type", "UPLOAD");
        const res = await fetch("/api/upload", { method: "POST", body: formData });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error ?? "Falha ao enviar arquivo.");
        successCount += 1;
      } catch {
        failCount += 1;
      }
    }

    setUploading(false);

    if (successCount > 0) {
      toast.success(
        successCount === 1 ? "Foto adicionada à biblioteca." : `${successCount} fotos adicionadas à biblioteca.`,
      );
      router.refresh();
    }
    if (failCount > 0) {
      toast.error(
        failCount === 1 ? "1 foto não pôde ser enviada." : `${failCount} fotos não puderam ser enviadas.`,
      );
    }
  }

  return (
    <>
      <input
        ref={inputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp"
        multiple
        className="hidden"
        onChange={handleChange}
      />
      <Button
        variant="outline"
        onClick={() => inputRef.current?.click()}
        disabled={uploading}
      >
        <Upload /> {uploading ? "Enviando..." : "Adicionar fotos"}
      </Button>
    </>
  );
}
