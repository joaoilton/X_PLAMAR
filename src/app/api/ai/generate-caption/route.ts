import { NextResponse } from "next/server";

import { generateCaption } from "@/lib/ai";
import { generateCaptionSchema } from "@/lib/validations";

export async function POST(request: Request) {
  const json = await request.json();
  const parsed = generateCaptionSchema.safeParse(json);

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message }, { status: 400 });
  }

  try {
    const caption = await generateCaption(parsed.data);
    return NextResponse.json({ caption });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Falha ao gerar legenda.";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
