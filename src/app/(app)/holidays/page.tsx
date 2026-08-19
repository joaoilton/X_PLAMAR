import Link from "next/link";
import { PartyPopper, PlusCircle } from "lucide-react";

import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { CampaignPlanSchema } from "@/lib/campaign-plan";
import { daysUntil } from "@/lib/holiday-utils";
import { prisma } from "@/lib/prisma";
import { cn } from "@/lib/utils";

import { CampaignPlanView } from "./campaign-plan-view";
import { DeleteHolidayButton } from "./delete-holiday-button";
import { HolidayFormDialog } from "./holiday-form-dialog";
import { RegenerateSuggestionButton } from "./regenerate-suggestion-button";
import { SyncHolidaysButton } from "./sync-holidays-button";

export const dynamic = "force-dynamic";

export default async function HolidaysPage() {
  const holidays = await prisma.holiday.findMany();
  const now = new Date();

  const sorted = holidays
    .map((h) => ({ ...h, days: daysUntil(h.month, h.day, now) }))
    .sort((a, b) => a.days - b.days);

  return (
    <div>
      <PageHeader
        description="Principais datas do ano com plano de campanha completo: Instagram, ação na pista e app de fidelidade."
        actions={
          <div className="flex flex-wrap gap-2">
            <SyncHolidaysButton />
            <HolidayFormDialog />
          </div>
        }
      />

      <div className="flex max-w-3xl flex-col gap-3">
        {sorted.map((holiday) => {
          const parsedPlan = CampaignPlanSchema.safeParse(holiday.campaignPlan);
          const plan = parsedPlan.success ? parsedPlan.data : null;

          return (
            <Card
              key={holiday.id}
              className={cn(holiday.days <= 15 && "border-brand-green/50 bg-brand-green/5")}
            >
              <CardContent className="flex flex-col gap-3 pt-6">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div className="flex gap-3">
                    <div className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-full bg-brand-blue/10 text-brand-blue">
                      <PartyPopper className="size-4" />
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-medium text-foreground">{holiday.name}</h3>
                        <span className="text-xs font-medium text-brand-green">
                          em {holiday.days} {holiday.days === 1 ? "dia" : "dias"}
                        </span>
                        {holiday.source === "AUTO" ? (
                          <Badge variant="outline" className="text-[10px]">
                            Feriado nacional
                          </Badge>
                        ) : null}
                      </div>
                      <p className="mt-1 text-sm text-muted-foreground">{holiday.suggestedAction}</p>
                    </div>
                  </div>
                  <div className="flex shrink-0 flex-col items-start gap-1 sm:items-end">
                    <Button
                      size="sm"
                      render={
                        <Link
                          href={`/posts/new?theme=${encodeURIComponent(`${holiday.name}: ${holiday.suggestedAction}`)}&holidayId=${holiday.id}`}
                        />
                      }
                    >
                      <PlusCircle /> Criar post para esta data
                    </Button>
                    <RegenerateSuggestionButton holidayId={holiday.id} hasPlan={Boolean(plan)} />
                    <div className="flex gap-1">
                      <HolidayFormDialog
                        holiday={{
                          id: holiday.id,
                          name: holiday.name,
                          month: holiday.month,
                          day: holiday.day,
                          description: holiday.description,
                        }}
                      />
                      <DeleteHolidayButton holidayId={holiday.id} holidayName={holiday.name} />
                    </div>
                  </div>
                </div>

                {plan ? (
                  <CampaignPlanView plan={plan} />
                ) : (
                  <p className="text-xs text-muted-foreground">
                    Ainda sem plano de campanha completo (Instagram + pista + app de fidelidade) para
                    esta data — gere um com o botão acima.
                  </p>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
