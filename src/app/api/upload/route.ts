import { NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { buildStoragePath, uploadBuffer } from "@/lib/storage";

const ALLOWED_TYPES = new Set(["image/png", "image/jpeg", "image/webp"]);
const MAX_SIZE = 10 * 1024 * 1024;

export async function POST(request: Request) {
  const formData = await request.formData();
  const file = formData.get("file");
  const type = formData.get("type");
  const postId = formData.get("postId");

  if (!(file instanceof File)) {
    return NextResponse.json({ error: "Nenhum arquivo enviado." }, { status: 400 });
  }
  if (!ALLOWED_TYPES.has(file.type)) {
    return NextResponse.json(
      { error: "Formato de imagem não suportado (use PNG, JPG ou WEBP)." },
      { status: 400 },
    );
  }
  if (file.size > MAX_SIZE) {
    return NextResponse.json({ error: "Arquivo muito grande (máximo 10MB)." }, { status: 400 });
  }

  const mediaType = type === "LOGO" ? "LOGO" : "UPLOAD";
  const folder = mediaType === "LOGO" ? "logo" : "uploads";

  const buffer = Buffer.from(await file.arrayBuffer());
  const path = buildStoragePath(folder, file.name);
  const url = await uploadBuffer({ buffer, path, contentType: file.type });

  const mediaAsset = await prisma.mediaAsset.create({
    data: {
      url,
      type: mediaType,
      postId: typeof postId === "string" && postId.length > 0 ? postId : null,
    },
  });

  return NextResponse.json({ url, mediaAsset });
}
