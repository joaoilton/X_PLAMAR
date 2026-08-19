import { NextResponse } from "next/server";
import OpenAI from "openai";

import { BUSINESS_CONTEXT } from "@/lib/business-context";
import { prisma } from "@/lib/prisma";

export async function POST(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const holiday = await prisma.holiday.findUnique({ where: { id } });
  if (!holiday) {
    return NextResponse.json({ error: "Data comemorativa não encontrada." }, { status: 404 });
  }

  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return NextResponse.json({ error: "OPENAI_API_KEY não configurada." }, { status: 502 });
  }

  const client = new OpenAI({ apiKey });
  const response = await client.chat.completions.create({
    model: "gpt-4o-mini",
    temperature: 0.7,
    messages: [
      {
        role: "system",
        content: `Você sugere ações/campanhas de marketing para redes sociais. ${BUSINESS_CONTEXT}\n\nResponda apenas com a sugestão em português, em um parágrafo curto (2-3 frases), prática e específica para o negócio.`,
      },
      {
        role: "user",
        content: `Data comemorativa: ${holiday.name}${holiday.description ? ` (${holiday.description})` : ""}. Sugira uma ação/campanha para o Instagram do posto nessa data.`,
      },
    ],
  });

  const suggestion = response.choices[0]?.message?.content?.trim();
  if (!suggestion) {
    return NextResponse.json({ error: "Falha ao gerar sugestão." }, { status: 502 });
  }

  const updated = await prisma.holiday.update({
    where: { id },
    data: { suggestedAction: suggestion, suggestedActionUpdatedAt: new Date() },
  });

  return NextResponse.json({ holiday: updated });
}
