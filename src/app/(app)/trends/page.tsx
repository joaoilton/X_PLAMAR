import { formatDistanceToNow } from "date-fns";
import { ptBR } from "date-fns/locale";
import { Star, TrendingUp } from "lucide-react";

import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { COMPETITORS, type CompetitorKey } from "@/lib/competitor-intel";
import { prisma } from "@/lib/prisma";

import { ManualNoteDialog } from "./manual-note-dialog";
import { RefreshCompetitorsButton } from "./refresh-competitors-button";

function SourceBadge({ source }: { source: "AUTO" | "MANUAL" }) {
  return (
    <Badge
      variant="outline"
      className={
        source === "AUTO"
          ? "border-transparent bg-brand-blue/10 text-brand-blue"
          : "border-transparent bg-amber-100 text-amber-900"
      }
    >
      {source === "AUTO" ? "Buscado automaticamente" : "Observação manual"}
    </Badge>
  );
}

export const dynamic = "force-dynamic";

export default async function TrendsPage() {
  const trends = await prisma.marketTrend.findMany({ orderBy: { fetchedAt: "desc" } });

  const competitorKeys = Object.keys(COMPETITORS) as CompetitorKey[];
  const competitorData = await Promise.all(
    competitorKeys.map(async (key) => {
      const [latestAuto, manualNotes] = await Promise.all([
        prisma.competitorSnapshot.findFirst({
          where: { competitor: key, source: "AUTO" },
          orderBy: { fetchedAt: "desc" },
        }),
        prisma.competitorSnapshot.findMany({
          where: { competitor: key, source: "MANUAL" },
          orderBy: { fetchedAt: "desc" },
          take: 5,
        }),
      ]);
      return { key, latestAuto, manualNotes };
    }),
  );

  return (
    <div>
      <PageHeader
        description="Tendências do setor e monitoramento dos concorrentes diretos."
        actions={<RefreshCompetitorsButton />}
      />

      <h2 className="mb-3 text-sm font-semibold text-foreground">Tendências do setor</h2>
      <div className="mb-8 grid max-w-5xl gap-3 sm:grid-cols-3">
        {trends.map((trend) => (
          <Card key={trend.id}>
            <CardHeader className="pb-2">
              <div className="flex items-center gap-2">
                <TrendingUp className="size-4 text-brand-green" />
                <Badge variant="secondary" className="text-[10px] uppercase">
                  {trend.category}
                </Badge>
              </div>
              <CardTitle className="text-sm leading-snug">{trend.title}</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">{trend.description}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <h2 className="mb-3 text-sm font-semibold text-foreground">Concorrentes diretos</h2>
      <div className="grid max-w-5xl gap-4 sm:grid-cols-2">
        {competitorData.map(({ key, latestAuto, manualNotes }) => (
          <Card key={key}>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-base">{COMPETITORS[key].label}</CardTitle>
              <ManualNoteDialog competitor={key} competitorLabel={COMPETITORS[key].label} />
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              {latestAuto ? (
                <div className="flex flex-col gap-2 rounded-lg border border-border p-3">
                  <div className="flex items-center justify-between">
                    <SourceBadge source="AUTO" />
                    <span className="text-xs text-muted-foreground">
                      atualizado{" "}
                      {formatDistanceToNow(latestAuto.fetchedAt, { addSuffix: true, locale: ptBR })}
                    </span>
                  </div>
                  {latestAuto.googleRating ? (
                    <p className="flex items-center gap-1 text-sm text-foreground">
                      <Star className="size-3.5 fill-amber-400 text-amber-400" />
                      {latestAuto.googleRating.toFixed(1)} ({latestAuto.googleReviewCount ?? 0}{" "}
                      avaliações no Google)
                    </p>
                  ) : null}
                  {latestAuto.fuelPriceInfo ? (
                    <p className="text-sm text-foreground">
                      <strong>Combustível: </strong>
                      {latestAuto.fuelPriceInfo}
                    </p>
                  ) : null}
                  {latestAuto.promotions ? (
                    <p className="text-sm text-foreground">
                      <strong>Promoções: </strong>
                      {latestAuto.promotions}
                    </p>
                  ) : null}
                  {!latestAuto.googleRating && !latestAuto.fuelPriceInfo && !latestAuto.promotions ? (
                    <p className="text-sm text-muted-foreground">
                      Nenhuma informação pública encontrada nesta atualização.
                    </p>
                  ) : null}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">
                  Ainda sem dados automáticos. Clique em &ldquo;Atualizar agora&rdquo; para buscar.
                </p>
              )}

              {manualNotes.length > 0 ? (
                <div className="flex flex-col gap-2">
                  <p className="text-xs font-semibold text-muted-foreground uppercase">
                    Observações manuais
                  </p>
                  {manualNotes.map((note) => (
                    <div key={note.id} className="rounded-lg border border-amber-200 bg-amber-50 p-3">
                      <div className="mb-1 flex items-center justify-between">
                        <SourceBadge source="MANUAL" />
                        <span className="text-xs text-muted-foreground">
                          {formatDistanceToNow(note.fetchedAt, { addSuffix: true, locale: ptBR })}
                        </span>
                      </div>
                      <p className="text-sm text-foreground">{note.note}</p>
                    </div>
                  ))}
                </div>
              ) : null}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
