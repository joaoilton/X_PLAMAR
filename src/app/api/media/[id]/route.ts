import { NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { deleteObject, storagePathFromPublicUrl } from "@/lib/storage";

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;

  const asset = await prisma.mediaAsset.findUnique({ where: { id } });
  if (!asset) {
    return NextResponse.json({ error: "Arquivo não encontrado." }, { status: 404 });
  }

  const path = storagePathFromPublicUrl(asset.url);
  if (path) {
    try {
      await deleteObject(path);
    } catch {
      // Segue removendo o registro mesmo se o arquivo já não existir no storage.
    }
  }

  await prisma.mediaAsset.delete({ where: { id } });

  return NextResponse.json({ ok: true });
}
