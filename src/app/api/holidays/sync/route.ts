import { NextResponse } from "next/server";

import { syncNationalHolidays } from "@/lib/sync-holidays";

export async function POST() {
  try {
    const result = await syncNationalHolidays();
    return NextResponse.json(result);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Falha ao sincronizar feriados.";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
