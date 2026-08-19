import Link from "next/link";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { Activity, CalendarDays, ClipboardCheck, PartyPopper } from "lucide-react";

import { PageHeader } from "@/components/layout/page-header";
import { StatusBadge } from "@/components/posts/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { daysUntil } from "@/lib/holiday-utils";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const now = new Date();
  const in7Days = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);

  const pendingCount = await prisma.post.count({ where: { status: "PENDING_APPROVAL" } });
  const upcomingPosts = await prisma.post.findMany({
    where: { scheduledDate: { gte: now, lte: in7Days } },
    orderBy: { scheduledDate: "asc" },
    take: 6,
  });
  const holidays = await prisma.holiday.findMany();
  const publishedWithReach = await prisma.post.findMany({
    where: { status: "PUBLISHED", reach: { gt: 0 } },
    select: { likes: true, comments: true, reach: true },
  });

  const upcomingHolidays = holidays
    .map((h) => ({ ...h, days: daysUntil(h.month, h.day, now) }))
    .filter((h) => h.days >= 0 && h.days <= 30)
    .sort((a, b) => a.days - b.days)
    .slice(0, 5);

  const engagementRates = publishedWithReach.map(
    (p) => (((p.likes ?? 0) + (p.comments ?? 0)) / (p.reach as number)) * 100,
  );
  const statEngagement =
    engagementRates.length > 0
      ? `${(engagementRates.reduce((a, b) => a + b, 0) / engagementRates.length).toFixed(1)}%`
      : "—";

  return (
    <div>
      <PageHeader
        description="Visão geral do planejamento de marketing do Posto Neópolis."
        actions={
          <Button render={<Link href="/calendar" />} variant="outline">
            <CalendarDays /> Ver calendário
          </Button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Aguardando aprovação
            </CardTitle>
            <ClipboardCheck className="size-4 text-brand-blue" />
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-semibold text-foreground">{pendingCount}</p>
            <Link href="/approval" className="text-sm text-brand-blue hover:underline">
              Ver fila de aprovação
            </Link>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Agendados (próx. 7 dias)
            </CardTitle>
            <CalendarDays className="size-4 text-brand-blue" />
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-semibold text-foreground">{upcomingPosts.length}</p>
            <Link href="/calendar" className="text-sm text-brand-blue hover:underline">
              Ver calendário
            </Link>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Datas se aproximando
            </CardTitle>
            <PartyPopper className="size-4 text-brand-blue" />
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-semibold text-foreground">{upcomingHolidays.length}</p>
            <Link href="/holidays" className="text-sm text-brand-blue hover:underline">
              Ver datas comemorativas
            </Link>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Engajamento médio
            </CardTitle>
            <Activity className="size-4 text-brand-blue" />
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-semibold text-foreground">{statEngagement}</p>
            <Link href="/published" className="text-sm text-brand-blue hover:underline">
              Ver publicados
            </Link>
          </CardContent>
        </Card>
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Próximos posts agendados</CardTitle>
          </CardHeader>
          <CardContent>
            {upcomingPosts.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                Nenhum post agendado para os próximos 7 dias.
              </p>
            ) : (
              <ul className="flex flex-col gap-3">
                {upcomingPosts.map((post) => (
                  <li key={post.id}>
                    <Link
                      href={`/posts/${post.id}`}
                      className="flex items-center justify-between gap-3 rounded-lg border border-border p-3 hover:bg-muted"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-foreground">
                          {post.theme}
                        </p>
                        {post.scheduledDate ? (
                          <p className="text-xs text-muted-foreground">
                            {format(post.scheduledDate, "d 'de' MMMM", { locale: ptBR })}
                          </p>
                        ) : null}
                      </div>
                      <StatusBadge status={post.status} />
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Datas comemorativas se aproximando</CardTitle>
          </CardHeader>
          <CardContent>
            {upcomingHolidays.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                Nenhuma data comemorativa nos próximos 30 dias.
              </p>
            ) : (
              <ul className="flex flex-col gap-3">
                {upcomingHolidays.map((h) => (
                  <li key={h.id}>
                    <Link
                      href="/holidays"
                      className="flex items-center justify-between gap-3 rounded-lg border border-border p-3 hover:bg-muted"
                    >
                      <p className="text-sm font-medium text-foreground">{h.name}</p>
                      <span className="shrink-0 text-xs text-muted-foreground">
                        em {h.days} {h.days === 1 ? "dia" : "dias"}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
