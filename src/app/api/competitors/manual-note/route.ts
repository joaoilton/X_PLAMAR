import { NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { manualCompetitorNoteSchema } from "@/lib/validations";

export async function POST(request: Request) {
  const json = await request.json();
  const parsed = manualCompetitorNoteSchema.safeParse(json);

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message }, { status: 400 });
  }

  const snapshot = await prisma.competitorSnapshot.create({
    data: {
      competitor: parsed.data.competitor,
      note: parsed.data.note,
      source: "MANUAL",
    },
  });

  return NextResponse.json({ snapshot });
}
