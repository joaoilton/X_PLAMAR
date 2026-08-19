"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { Pencil, Plus } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

type HolidayFormValues = {
  id: string;
  name: string;
  month: number;
  day: number;
  description: string | null;
};

export function HolidayFormDialog({ holiday }: { holiday?: HolidayFormValues }) {
  const router = useRouter();
  const isEditing = Boolean(holiday);
  const [open, setOpen] = useState(false);
  const [name, setName] = useState(holiday?.name ?? "");
  const [month, setMonth] = useState(String(holiday?.month ?? ""));
  const [day, setDay] = useState(String(holiday?.day ?? ""));
  const [description, setDescription] = useState(holiday?.description ?? "");
  const [saving, setSaving] = useState(false);

  async function handleSave() {
    const monthNum = Number(month);
    const dayNum = Number(day);
    if (!name.trim() || !monthNum || !dayNum) {
      toast.error("Preencha nome, mês e dia.");
      return;
    }

    setSaving(true);
    try {
      const res = await fetch(isEditing ? `/api/holidays/${holiday!.id}` : "/api/holidays", {
        method: isEditing ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          month: monthNum,
          day: dayNum,
          description: description.trim() || null,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Falha ao salvar data comemorativa.");
      toast.success(isEditing ? "Data comemorativa atualizada." : "Data comemorativa criada.");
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
      <DialogTrigger
        render={
          isEditing ? (
            <Button variant="ghost" size="sm" />
          ) : (
            <Button variant="outline" />
          )
        }
      >
        {isEditing ? (
          <>
            <Pencil /> Editar
          </>
        ) : (
          <>
            <Plus /> Nova data comemorativa
          </>
        )}
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{isEditing ? "Editar data comemorativa" : "Nova data comemorativa"}</DialogTitle>
        </DialogHeader>
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="holiday-name">Nome</Label>
            <Input
              id="holiday-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ex: Dia do Frentista"
            />
          </div>
          <div className="flex gap-3">
            <div className="flex flex-1 flex-col gap-1.5">
              <Label htmlFor="holiday-month">Mês</Label>
              <Input
                id="holiday-month"
                type="number"
                min={1}
                max={12}
                value={month}
                onChange={(e) => setMonth(e.target.value)}
              />
            </div>
            <div className="flex flex-1 flex-col gap-1.5">
              <Label htmlFor="holiday-day">Dia</Label>
              <Input
                id="holiday-day"
                type="number"
                min={1}
                max={31}
                value={day}
                onChange={(e) => setDay(e.target.value)}
              />
            </div>
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="holiday-description">Descrição (opcional)</Label>
            <Textarea
              id="holiday-description"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>
        </div>
        <DialogFooter>
          <Button onClick={handleSave} disabled={saving}>
            {saving ? "Salvando..." : "Salvar"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
