"use client";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

export type PostBasics = {
  theme: string;
  tone: "SERIO" | "DESCONTRAIDO";
  scheduledDate: string; // yyyy-mm-dd
};

export function PostBasicsFields({
  value,
  onChange,
}: {
  value: PostBasics;
  onChange: (value: PostBasics) => void;
}) {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="theme">Tema / produto</Label>
        <Textarea
          id="theme"
          placeholder="Ex: promoção de troca de óleo para o Dia dos Pais"
          value={value.theme}
          onChange={(e) => onChange({ ...value, theme: e.target.value })}
          rows={3}
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <Label>Tom de voz</Label>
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
              onClick={() => onChange({ ...value, tone: opt.key })}
              className={cn(
                "flex-1 rounded-lg border px-3 py-2 text-sm font-medium transition-colors",
                value.tone === opt.key
                  ? "border-brand-blue bg-brand-blue/5 text-brand-blue"
                  : "border-border text-muted-foreground hover:bg-muted",
              )}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="scheduledDate">Data pretendida de publicação</Label>
        <Input
          id="scheduledDate"
          type="date"
          value={value.scheduledDate}
          onChange={(e) => onChange({ ...value, scheduledDate: e.target.value })}
        />
      </div>
    </div>
  );
}
