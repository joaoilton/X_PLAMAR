import { NextResponse } from "next/server";

import { generatePostImages } from "@/lib/ai";
import { applyBrandOverlay } from "@/lib/image-compose";
import { prisma } from "@/lib/prisma";
import { buildStoragePath, uploadBuffer } from "@/lib/storage";
import { generateImageSchema } from "@/lib/validations";

export async function POST(request: Request) {
  const json = await request.json();
  const parsed = generateImageSchema.safeParse(json);

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message }, { status: 400 });
  }

  const { postId, theme, tone } = parsed.data;

  const post = await prisma.post.findUnique({ where: { id: postId } });
  if (!post) {
    return NextResponse.json({ error: "Post não encontrado." }, { status: 404 });
  }

  const settings = await prisma.settings.findUnique({ where: { id: "settings" } });

  let logoBuffer: Buffer | null = null;
  if (settings?.logoUrl) {
    try {
      const res = await fetch(settings.logoUrl);
      if (res.ok) {
        logoBuffer = Buffer.from(await res.arrayBuffer());
      }
    } catch {
      logoBuffer = null;
    }
  }

  let images: Buffer[];
  try {
    images = await generatePostImages({ theme, tone, count: 3 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Falha ao gerar imagens.";
    return NextResponse.json({ error: message }, { status: 502 });
  }

  const variants = [];
  for (const [index, imageBuffer] of images.entries()) {
    const composed = await applyBrandOverlay(imageBuffer, logoBuffer);
    const path = buildStoragePath(`posts/${postId}`, `variant-${index + 1}.png`);
    const url = await uploadBuffer({ buffer: composed, path, contentType: "image/png" });
    const variant = await prisma.postImageVariant.create({
      data: { postId, url },
    });
    variants.push(variant);
  }

  return NextResponse.json({ variants });
}
