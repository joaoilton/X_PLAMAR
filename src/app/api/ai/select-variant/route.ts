import { NextResponse } from "next/server";
import { z } from "zod";

import { prisma } from "@/lib/prisma";

const schema = z.object({ postId: z.string(), variantId: z.string() });

export async function POST(request: Request) {
  const json = await request.json();
  const parsed = schema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message }, { status: 400 });
  }
  const { postId, variantId } = parsed.data;

  const variant = await prisma.postImageVariant.findUnique({ where: { id: variantId } });
  if (!variant || variant.postId !== postId) {
    return NextResponse.json({ error: "Variação não encontrada." }, { status: 404 });
  }

  await prisma.$transaction([
    prisma.postImageVariant.updateMany({
      where: { postId },
      data: { selected: false },
    }),
    prisma.postImageVariant.update({
      where: { id: variantId },
      data: { selected: true },
    }),
    prisma.post.update({
      where: { id: postId },
      data: { finalImageUrl: variant.url },
    }),
  ]);

  return NextResponse.json({ ok: true });
}
