import { NextResponse } from "next/server";
import { z } from "zod";

import { prisma } from "@/lib/prisma";

const schema = z.object({
  logoUrl: z.string().url().optional().nullable(),
  defaultTone: z.enum(["SERIO", "DESCONTRAIDO"]).optional(),
});

export async function PATCH(request: Request) {
  const json = await request.json();
  const parsed = schema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message }, { status: 400 });
  }

  const settings = await prisma.settings.upsert({
    where: { id: "settings" },
    update: parsed.data,
    create: { id: "settings", ...parsed.data },
  });

  return NextResponse.json({ settings });
}
