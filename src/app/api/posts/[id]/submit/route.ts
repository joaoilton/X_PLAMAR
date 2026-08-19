import { NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";

export async function POST(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;

  const post = await prisma.post.findUnique({ where: { id } });
  if (!post) {
    return NextResponse.json({ error: "Post não encontrado." }, { status: 404 });
  }
  if (!post.finalImageUrl) {
    return NextResponse.json(
      { error: "Escolha ou gere uma imagem final antes de enviar para aprovação." },
      { status: 400 },
    );
  }
  if (!post.caption) {
    return NextResponse.json(
      { error: "Adicione uma legenda antes de enviar para aprovação." },
      { status: 400 },
    );
  }

  const updated = await prisma.post.update({
    where: { id },
    data: { status: "PENDING_APPROVAL" },
  });

  return NextResponse.json({ post: updated });
}
