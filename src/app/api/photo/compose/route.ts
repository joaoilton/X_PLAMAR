import { NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { buildStoragePath, uploadBuffer } from "@/lib/storage";

export async function POST(request: Request) {
  const formData = await request.formData();
  const file = formData.get("file");
  const postId = formData.get("postId");
  const format = formData.get("format");

  if (!(file instanceof File)) {
    return NextResponse.json({ error: "Nenhuma imagem composta recebida." }, { status: 400 });
  }
  if (typeof postId !== "string" || !postId) {
    return NextResponse.json({ error: "postId obrigatório." }, { status: 400 });
  }

  const post = await prisma.post.findUnique({ where: { id: postId } });
  if (!post) {
    return NextResponse.json({ error: "Post não encontrado." }, { status: 404 });
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  const path = buildStoragePath(`posts/${postId}`, `composed-${format ?? "square"}.png`);
  const url = await uploadBuffer({ buffer, path, contentType: "image/png" });

  const [mediaAsset] = await prisma.$transaction([
    prisma.mediaAsset.create({
      data: {
        url,
        type: "COMPOSED",
        format: typeof format === "string" ? format : null,
        postId,
      },
    }),
    prisma.post.update({ where: { id: postId }, data: { finalImageUrl: url } }),
  ]);

  return NextResponse.json({ url, mediaAsset });
}
