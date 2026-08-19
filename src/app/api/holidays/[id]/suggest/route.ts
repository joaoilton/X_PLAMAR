import { NextResponse } from "next/server";
import OpenAI from "openai";

import { CampaignPlanSchema } from "@/lib/campaign-plan";
import { BUSINESS_CONTEXT, FEED_STYLE_PROMPT, LOYALTY_APP_CONTEXT } from "@/lib/business-context";
import { prisma } from "@/lib/prisma";

const SYSTEM_PROMPT = `Você planeja campanhas de marketing completas para um posto de combustíveis
de bairro. ${BUSINESS_CONTEXT}

${LOYALTY_APP_CONTEXT}

${FEED_STYLE_PROMPT}

Para a data comemorativa informada, monte um plano de campanha cobrindo 3 canais: Instagram,
ação presencial na pista do posto, e o app de fidelidade. Nunca sugira desconto no preço do
combustível em si (nem no Instagram, nem na pista, nem no app) — os descontos possíveis são
apenas os já descritos (pontos, prêmios, valor cheio, centavos por litro no app de fidelidade).
Seja específico e prático: valores em reais, duração em dias, e se faz sentido patrocinar o post.

Responda apenas em JSON válido, exatamente neste formato:
{
  "instagram": {
    "resumo": "frase curta com o tema do post",
    "ideias": [{ "tipo": "foto" | "video", "descricao": "string" }],
    "patrocinado": boolean,
    "valorSugerido": "string com valor em R$ ou null se não for patrocinado",
    "duracaoDias": number,
    "imagePrompt": "prompt em português pronto para gerar a imagem, seguindo o estilo de feed descrito acima"
  },
  "pista": {
    "descricao": "string",
    "mecanica": "string (ex: sorteio, brinde, ação comunitária)",
    "comoExecutar": "string com passos práticos",
    "duracaoDias": number
  },
  "appFidelidade": {
    "tipo": "sorteio" | "pontos_x" | "desconto_centavos" | "desconto_valor" | "roleta" | "nenhuma",
    "descricao": "string",
    "valorSugerido": "string ou null",
    "duracaoDias": number
  }
}`;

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
      { role: "system", content: SYSTEM_PROMPT },
      {
        role: "user",
        content: `Data comemorativa: ${holiday.name}${holiday.description ? ` (${holiday.description})` : ""}. Monte o plano de campanha para essa data.`,
      },
    ],
    response_format: { type: "json_object" },
  });

  const raw = response.choices[0]?.message?.content;
  if (!raw) {
    return NextResponse.json({ error: "Falha ao gerar plano de campanha." }, { status: 502 });
  }

  const parsedResult = CampaignPlanSchema.safeParse(JSON.parse(raw));
  if (!parsedResult.success) {
    return NextResponse.json(
      { error: "A IA retornou um plano em formato inesperado. Tente gerar novamente." },
      { status: 502 },
    );
  }

  const plan = parsedResult.data;
  const updated = await prisma.holiday.update({
    where: { id },
    data: {
      campaignPlan: plan,
      suggestedAction: plan.instagram.resumo,
      suggestedActionUpdatedAt: new Date(),
    },
  });

  return NextResponse.json({ holiday: updated });
}
