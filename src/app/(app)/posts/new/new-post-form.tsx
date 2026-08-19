"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { Image as ImageIcon, Sparkles } from "lucide-react";

import { PostBasicsFields, type PostBasics } from "@/components/posts/post-basics-fields";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type PostType = "AI_IMAGE" | "REAL_PHOTO";

export function NewPostForm({
  initialTheme,
  initialHolidayId,
}: {
  initialTheme: string;
  initialHolidayId: string | null;
}) {
  const router = useRouter();
  const [basics, setBasics] = useState<PostBasics>({
    theme: initialTheme,
    tone: "SERIO",
    scheduledDate: "",
  });
  const [type, setType] = useState<PostType | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleContinue() {
    if (!basics.theme.trim()) {
      toast.error("Descreva o tema do post.");
      return;
    }
    if (!type) {
      toast.error("Escolha como quer criar o conteúdo.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/posts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          theme: basics.theme,
          tone: basics.tone,
          type,
          scheduledDate: basics.scheduledDate
            ? new Date(basics.scheduledDate).toISOString()
            : null,
          holidayId: initialHolidayId,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Falha ao criar post.");

      const nextPath = type === "AI_IMAGE" ? "/posts/new/ai" : "/posts/new/photo";
      router.push(`${nextPath}?postId=${data.post.id}`);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Erro inesperado.");
      setSubmitting(false);
    }
  }

  return (
    <div className="flex max-w-xl flex-col gap-6">
      <PostBasicsFields value={basics} onChange={setBasics} />

      <div className="flex flex-col gap-2">
        <p className="text-sm font-medium text-foreground">Como você quer criar o conteúdo?</p>
        <div className="grid gap-3 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => setType("AI_IMAGE")}
            className={cn(
              "flex flex-col items-start gap-2 rounded-xl border p-4 text-left transition-colors",
              type === "AI_IMAGE"
                ? "border-brand-blue bg-brand-blue/5"
                : "border-border hover:bg-muted",
            )}
          >
            <Sparkles className="size-5 text-brand-blue" />
            <span className="text-sm font-semibold text-foreground">Gerar imagem por IA</span>
            <span className="text-xs text-muted-foreground">
              Cria uma arte original a partir do tema informado.
            </span>
          </button>
          <button
            type="button"
            onClick={() => setType("REAL_PHOTO")}
            className={cn(
              "flex flex-col items-start gap-2 rounded-xl border p-4 text-left transition-colors",
              type === "REAL_PHOTO"
                ? "border-brand-blue bg-brand-blue/5"
                : "border-border hover:bg-muted",
            )}
          >
            <ImageIcon className="size-5 text-brand-blue" />
            <span className="text-sm font-semibold text-foreground">Usar foto real do posto</span>
            <span className="text-xs text-muted-foreground">
              Envie uma foto e personalize com a identidade da marca.
            </span>
          </button>
        </div>
      </div>

      <Button onClick={handleContinue} disabled={submitting} className="self-start">
        {submitting ? "Criando..." : "Continuar"}
      </Button>
    </div>
  );
}
