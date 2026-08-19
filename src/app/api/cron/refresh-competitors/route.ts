import { NextResponse } from "next/server";

import { refreshAllCompetitors, refreshMarketTrends } from "@/lib/refresh-competitors";

export async function GET(request: Request) {
  const authHeader = request.headers.get("authorization");
  const expected = process.env.CRON_SECRET;

  if (!expected || authHeader !== `Bearer ${expected}`) {
    return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
  }

  try {
    const [snapshots, trends] = await Promise.all([refreshAllCompetitors(), refreshMarketTrends()]);
    return NextResponse.json({ ok: true, count: snapshots.length, trendCount: trends.length });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Falha ao atualizar concorrentes.";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
