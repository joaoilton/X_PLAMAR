"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { RefreshCw } from "lucide-react";

import { Button } from "@/components/ui/button";

export function SyncHolidaysButton() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function handleClick() {
    setLoading(true);
    try {
      const res = await fetch("/api/holidays/sync", { method: "POST" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Falha ao sincronizar feriados.");
      toast.success(`Feriados nacionais sincronizados (${data.created} novos, ${data.updated} atualizados).`);
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Erro inesperado.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Button variant="outline" onClick={handleClick} disabled={loading}>
      <RefreshCw className={loading ? "animate-spin" : ""} />{" "}
      {loading ? "Sincronizando..." : "Sincronizar feriados nacionais"}
    </Button>
  );
}
