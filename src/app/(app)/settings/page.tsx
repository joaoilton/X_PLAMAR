import { Check, X } from "lucide-react";

import { PageHeader } from "@/components/layout/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { prisma } from "@/lib/prisma";
import { cn } from "@/lib/utils";

import { SettingsForm } from "./settings-form";

const API_KEYS = [
  { key: "OPENAI_API_KEY", label: "OpenAI (geração de imagem e legenda)" },
  { key: "TAVILY_API_KEY", label: "Tavily (busca na web)" },
  { key: "GOOGLE_PLACES_API_KEY", label: "Google Places (avaliações, opcional)" },
  { key: "NEXT_PUBLIC_SUPABASE_URL", label: "Supabase — URL do projeto" },
  { key: "SUPABASE_SERVICE_ROLE_KEY", label: "Supabase — service role key" },
  { key: "DATABASE_URL", label: "Banco de dados (Postgres)" },
] as const;

export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  const settings = await prisma.settings.findUnique({ where: { id: "settings" } });

  return (
    <div className="flex flex-col gap-8">
      <div>
        <PageHeader
          description="Identidade visual, preferências e status das integrações."
        />
        <SettingsForm
          initialLogoUrl={settings?.logoUrl ?? null}
          initialDefaultTone={settings?.defaultTone ?? "SERIO"}
        />
      </div>

      <Card className="max-w-xl">
        <CardHeader>
          <CardTitle className="text-base">Chaves de API</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="mb-3 text-sm text-muted-foreground">
            As chaves são configuradas por variáveis de ambiente no servidor — nunca ficam visíveis
            aqui, apenas o status de configuração.
          </p>
          <ul className="flex flex-col gap-2">
            {API_KEYS.map(({ key, label }) => {
              const configured = Boolean(process.env[key]);
              return (
                <li
                  key={key}
                  className="flex items-center justify-between rounded-lg border border-border px-3 py-2"
                >
                  <span className="text-sm text-foreground">{label}</span>
                  <span
                    className={cn(
                      "flex items-center gap-1.5 text-xs font-medium",
                      configured ? "text-success" : "text-destructive",
                    )}
                  >
                    {configured ? <Check className="size-3.5" /> : <X className="size-3.5" />}
                    {configured ? "Configurada" : "Não configurada"}
                  </span>
                </li>
              );
            })}
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}
