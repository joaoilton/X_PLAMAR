import Link from "next/link";
import {
  addMonths,
  addWeeks,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  isSameMonth,
  isToday,
  startOfMonth,
  startOfWeek,
} from "date-fns";
import { ptBR } from "date-fns/locale";
import { ChevronLeft, ChevronRight } from "lucide-react";

import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { prisma } from "@/lib/prisma";
import { cn } from "@/lib/utils";

const STATUS_CHIP: Record<string, string> = {
  DRAFT: "bg-[#F1F3F6] text-[#5B6472]",
  PENDING_APPROVAL: "bg-[#FFF7E6] text-[#92620A]",
  APPROVED: "bg-[#E7F8F0] text-[#04794F]",
  PUBLISHED: "bg-[#E7F0FB] text-[#004399]",
};

const STATUS_LEGEND: { key: string; label: string }[] = [
  { key: "DRAFT", label: "Rascunho" },
  { key: "PENDING_APPROVAL", label: "Aguardando aprovação" },
  { key: "APPROVED", label: "Aprovado" },
  { key: "PUBLISHED", label: "Publicado" },
];

export const dynamic = "force-dynamic";

export default async function CalendarPage({
  searchParams,
}: {
  searchParams: Promise<{ view?: string; ref?: string }>;
}) {
  const { view = "month", ref } = await searchParams;
  const refDate = ref ? new Date(`${ref}T00:00:00`) : new Date();

  const rangeStart = view === "week" ? startOfWeek(refDate) : startOfWeek(startOfMonth(refDate));
  const rangeEnd = view === "week" ? endOfWeek(refDate) : endOfWeek(endOfMonth(refDate));
  const days = eachDayOfInterval({ start: rangeStart, end: rangeEnd });

  const posts = await prisma.post.findMany({
    where: { scheduledDate: { gte: rangeStart, lte: rangeEnd } },
    orderBy: { scheduledDate: "asc" },
  });

  const postsByDay = new Map<string, typeof posts>();
  for (const post of posts) {
    if (!post.scheduledDate) continue;
    const key = format(post.scheduledDate, "yyyy-MM-dd");
    postsByDay.set(key, [...(postsByDay.get(key) ?? []), post]);
  }

  const prevRef = format(
    view === "week" ? addWeeks(refDate, -1) : addMonths(refDate, -1),
    "yyyy-MM-dd",
  );
  const nextRef = format(
    view === "week" ? addWeeks(refDate, 1) : addMonths(refDate, 1),
    "yyyy-MM-dd",
  );

  return (
    <div>
      <PageHeader description="Visualize os posts planejados e seus status." />

      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="icon"
            render={<Link href={`/calendar?view=${view}&ref=${prevRef}`} />}
          >
            <ChevronLeft />
          </Button>
          <p className="min-w-40 text-center text-sm font-medium text-foreground">
            {view === "week"
              ? `${format(rangeStart, "d MMM", { locale: ptBR })} – ${format(rangeEnd, "d MMM yyyy", { locale: ptBR })}`
              : format(refDate, "MMMM 'de' yyyy", { locale: ptBR })}
          </p>
          <Button
            variant="outline"
            size="icon"
            render={<Link href={`/calendar?view=${view}&ref=${nextRef}`} />}
          >
            <ChevronRight />
          </Button>
        </div>
        <div className="flex gap-1 rounded-lg border border-border p-1">
          <Button
            variant={view === "month" ? "secondary" : "ghost"}
            size="sm"
            render={<Link href={`/calendar?view=month&ref=${format(refDate, "yyyy-MM-dd")}`} />}
          >
            Mês
          </Button>
          <Button
            variant={view === "week" ? "secondary" : "ghost"}
            size="sm"
            render={<Link href={`/calendar?view=week&ref=${format(refDate, "yyyy-MM-dd")}`} />}
          >
            Semana
          </Button>
        </div>
      </div>

      <div className="overflow-x-auto rounded-xl border border-border bg-card">
        <div className="grid min-w-[700px] grid-cols-7">
          {["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"].map((d) => (
            <div
              key={d}
              className="border-b border-border bg-muted px-2 py-2 text-center text-[11px] font-bold text-muted-foreground-subtle"
            >
              {d}
            </div>
          ))}
          {days.map((day) => {
            const key = format(day, "yyyy-MM-dd");
            const dayPosts = postsByDay.get(key) ?? [];
            return (
              <div
                key={key}
                className={cn(
                  "min-h-28 border-b border-r border-border p-1.5 last:border-r-0",
                  !isSameMonth(day, refDate) && view === "month" && "bg-muted/40",
                )}
              >
                <p
                  className={cn(
                    "mb-1 text-xs font-bold",
                    isToday(day)
                      ? "flex size-5 items-center justify-center rounded-full bg-brand-blue text-white"
                      : "text-muted-foreground-subtle",
                  )}
                >
                  {format(day, "d")}
                </p>
                <div className="flex flex-col gap-1">
                  {dayPosts.map((post) => (
                    <Link
                      key={post.id}
                      href={`/posts/${post.id}`}
                      className={cn(
                        "block truncate rounded px-1.5 py-1 text-[10.5px] font-semibold",
                        STATUS_CHIP[post.status],
                      )}
                      title={post.theme}
                    >
                      {post.theme}
                    </Link>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-4 text-xs text-muted-foreground">
        {STATUS_LEGEND.map(({ key, label }) => (
          <span key={key} className="flex items-center gap-1.5">
            <span className={cn("size-2.5 rounded-[3px]", STATUS_CHIP[key])} /> {label}
          </span>
        ))}
      </div>
    </div>
  );
}
