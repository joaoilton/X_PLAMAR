"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { RefreshCw } from "lucide-react";

import { Button } from "@/components/ui/button";

export function RegenerateSuggestionButton({
  holidayId,
  hasPlan,
}: {
  holidayId: string;
  hasPlan: boolean;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function handleClick() {
    setLoading(true);
    try {
      const res = await fetch(`/api/holidays/${holidayId}/suggest`, { method: "POST" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Falha ao gerar plano de campanha.");
      toast.success("Plano de campanha atualizado.");
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Erro inesperado.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Button variant="ghost" size="sm" onClick={handleClick} disabled={loading}>
      <RefreshCw className={loading ? "animate-spin" : ""} />
      {hasPlan ? "Regerar plano com IA" : "Gerar plano completo com IA"}
    </Button>
  );
}
