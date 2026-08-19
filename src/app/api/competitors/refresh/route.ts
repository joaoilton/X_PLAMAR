import { NextResponse } from "next/server";

import { refreshAllCompetitors, refreshMarketTrends } from "@/lib/refresh-competitors";

export async function POST() {
  try {
    const [snapshots, trends] = await Promise.all([refreshAllCompetitors(), refreshMarketTrends()]);
    return NextResponse.json({ snapshots, trends });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Falha ao atualizar concorrentes.";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
