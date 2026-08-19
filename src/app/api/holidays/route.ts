import { NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { createHolidaySchema } from "@/lib/validations";

export async function POST(request: Request) {
  const json = await request.json();
  const parsed = createHolidaySchema.safeParse(json);

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message }, { status: 400 });
  }

  const holiday = await prisma.holiday.create({
    data: {
      ...parsed.data,
      source: "MANUAL",
      suggestedAction: "Gere um plano de campanha com IA.",
    },
  });

  return NextResponse.json({ holiday });
}
