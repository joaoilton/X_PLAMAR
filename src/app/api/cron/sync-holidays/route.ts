import { NextResponse } from "next/server";

import { syncNationalHolidays } from "@/lib/sync-holidays";

export async function GET(request: Request) {
  const authHeader = request.headers.get("authorization");
  const expected = process.env.CRON_SECRET;

  if (!expected || authHeader !== `Bearer ${expected}`) {
    return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
  }

  try {
    const result = await syncNationalHolidays();
    return NextResponse.json({ ok: true, ...result });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Falha ao sincronizar feriados.";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
