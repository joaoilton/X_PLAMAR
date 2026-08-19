"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

import { PostBasicsFields, type PostBasics } from "@/components/posts/post-basics-fields";
import { Button } from "@/components/ui/button";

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
  const [submitting, setSubmitting] = useState(false);

  async function handleContinue() {
    if (!basics.theme.trim()) {
      toast.error("Descreva o tema do post.");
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
          scheduledDate: basics.scheduledDate
            ? new Date(basics.scheduledDate).toISOString()
            : null,
          holidayId: initialHolidayId,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Falha ao criar post.");

      router.push(`/posts/${data.post.id}`);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Erro inesperado.");
      setSubmitting(false);
    }
  }

  return (
    <div className="flex max-w-xl flex-col gap-6">
      <PostBasicsFields value={basics} onChange={setBasics} />

      <Button onClick={handleContinue} disabled={submitting} className="self-start">
        {submitting ? "Criando..." : "Continuar"}
      </Button>
    </div>
  );
}
