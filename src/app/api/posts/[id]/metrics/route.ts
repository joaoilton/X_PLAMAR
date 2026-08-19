import { NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { publishMetricsSchema } from "@/lib/validations";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const json = await request.json();
  const parsed = publishMetricsSchema.safeParse(json);

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message }, { status: 400 });
  }

  const post = await prisma.post.update({
    where: { id },
    data: parsed.data,
  });

  return NextResponse.json({ post });
}
