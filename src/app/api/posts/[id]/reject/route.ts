import { NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const json = await request.json().catch(() => ({}));
  const note = typeof json.note === "string" ? json.note : null;

  const post = await prisma.post.update({
    where: { id },
    data: { status: "DRAFT", rejectionNote: note },
  });

  return NextResponse.json({ post });
}
