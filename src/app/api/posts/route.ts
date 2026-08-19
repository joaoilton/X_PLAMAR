import { NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { createPostSchema } from "@/lib/validations";

export async function POST(request: Request) {
  const json = await request.json();
  const parsed = createPostSchema.safeParse(json);

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message }, { status: 400 });
  }

  const { theme, tone, type, scheduledDate, holidayId } = parsed.data;

  const post = await prisma.post.create({
    data: {
      theme,
      tone,
      type,
      scheduledDate: scheduledDate ? new Date(scheduledDate) : null,
      holidayId: holidayId ?? null,
    },
  });

  return NextResponse.json({ post });
}
