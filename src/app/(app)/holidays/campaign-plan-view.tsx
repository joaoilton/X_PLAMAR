"use client";

import { toast } from "sonner";
import { Camera, Copy, Gift, Store } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { APP_FIDELIDADE_LABELS, type CampaignPlan } from "@/lib/campaign-plan";

function daysBadge(days: number) {
  return `${days} ${days === 1 ? "dia" : "dias"}`;
}

export function CampaignPlanView({ plan }: { plan: CampaignPlan }) {
  async function handleCopyPrompt() {
    await navigator.clipboard.writeText(plan.instagram.imagePrompt);
    toast.success("Prompt de imagem copiado!");
  }

  return (
    <Tabs defaultValue="instagram" className="mt-3 w-full">
      <TabsList>
        <TabsTrigger value="instagram">
          <Camera /> Instagram
        </TabsTrigger>
        <TabsTrigger value="pista">
          <Store /> Na pista
        </TabsTrigger>
        <TabsTrigger value="app">
          <Gift /> App de fidelidade
        </TabsTrigger>
      </TabsList>

      <TabsContent value="instagram" className="flex flex-col gap-2 pt-3">
        <div className="flex flex-wrap gap-1.5">
          <Badge variant={plan.instagram.patrocinado ? "default" : "outline"}>
            {plan.instagram.patrocinado ? "Patrocinado" : "Orgânico"}
          </Badge>
          {plan.instagram.valorSugerido ? (
            <Badge variant="outline">{plan.instagram.valorSugerido}</Badge>
          ) : null}
          <Badge variant="outline">{daysBadge(plan.instagram.duracaoDias)}</Badge>
        </div>
        <ul className="flex flex-col gap-1 text-sm text-muted-foreground">
          {plan.instagram.ideias.map((idea, i) => (
            <li key={i}>
              <span className="font-medium text-foreground">
                {idea.tipo === "foto" ? "Foto" : "Vídeo"}:
              </span>{" "}
              {idea.descricao}
            </li>
          ))}
        </ul>
        <div className="mt-1 rounded-md border border-border bg-muted/40 p-2 text-xs text-muted-foreground">
          {plan.instagram.imagePrompt}
        </div>
        <Button variant="outline" size="sm" className="w-fit" onClick={handleCopyPrompt}>
          <Copy /> Copiar prompt de imagem
        </Button>
      </TabsContent>

      <TabsContent value="pista" className="flex flex-col gap-2 pt-3">
        <p className="text-sm text-muted-foreground">{plan.pista.descricao}</p>
        <div className="flex flex-wrap gap-1.5">
          <Badge variant="outline">{plan.pista.mecanica}</Badge>
          <Badge variant="outline">{daysBadge(plan.pista.duracaoDias)}</Badge>
        </div>
        <p className="text-sm text-muted-foreground">
          <span className="font-medium text-foreground">Como executar: </span>
          {plan.pista.comoExecutar}
        </p>
      </TabsContent>

      <TabsContent value="app" className="flex flex-col gap-2 pt-3">
        <p className="text-sm text-muted-foreground">{plan.appFidelidade.descricao}</p>
        <div className="flex flex-wrap gap-1.5">
          <Badge variant="outline">{APP_FIDELIDADE_LABELS[plan.appFidelidade.tipo]}</Badge>
          {plan.appFidelidade.valorSugerido ? (
            <Badge variant="outline">{plan.appFidelidade.valorSugerido}</Badge>
          ) : null}
          <Badge variant="outline">{daysBadge(plan.appFidelidade.duracaoDias)}</Badge>
        </div>
      </TabsContent>
    </Tabs>
  );
}
