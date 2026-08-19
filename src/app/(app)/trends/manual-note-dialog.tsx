"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { Plus } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export function ManualNoteDialog({
  competitor,
  competitorLabel,
}: {
  competitor: "NOVO_HORIZONTE" | "MONTE_BELO";
  competitorLabel: string;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);

  async function handleSave() {
    if (!note.trim()) return;
    setSaving(true);
    try {
      const res = await fetch("/api/competitors/manual-note", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ competitor, note }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Falha ao salvar observação.");
      toast.success("Observação adicionada.");
      setNote("");
      setOpen(false);
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Erro inesperado.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button variant="outline" size="sm" />}>
        <Plus /> Adicionar observação manual
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Observação manual — {competitorLabel}</DialogTitle>
        </DialogHeader>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="note">O que você observou (ex: posts no Instagram, ação no local)</Label>
          <Textarea
            id="note"
            rows={4}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Ex: postaram um story sobre promoção de troca de óleo em 15/08"
          />
        </div>
        <DialogFooter>
          <Button onClick={handleSave} disabled={saving || !note.trim()}>
            {saving ? "Salvando..." : "Salvar observação"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
