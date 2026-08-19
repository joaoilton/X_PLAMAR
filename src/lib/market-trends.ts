import "server-only";

import OpenAI from "openai";

import { BUSINESS_CONTEXT } from "@/lib/business-context";
import { isTavilyConfigured, searchWeb } from "@/lib/search";

const TREND_QUERIES = [
  "ideias de marketing e promoções de postos de combustível que funcionam",
  "ações de fidelização de clientes em postos de gasolina",
  "tendências de Instagram e redes sociais para postos de combustível",
  "parcerias e programas de recompensa de postos de gasolina no Brasil",
];

export type MarketTrendItem = {
  title: string;
  description: string;
  category: string;
};

async function summarizeTrends(
  results: { title: string; url: string; content: string }[],
): Promise<MarketTrendItem[]> {
  if (results.length === 0) return [];

  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) return [];

  const client = new OpenAI({ apiKey });
  const sourceText = results
    .map((r, i) => `[${i + 1}] ${r.title}\n${r.content}`)
    .join("\n\n")
    .slice(0, 8000);

  const response = await client.chat.completions.create({
    model: "gpt-4o-mini",
    temperature: 0.3,
    messages: [
      {
        role: "system",
        content:
          'Você analisa resultados de busca na web sobre o que diversos postos de combustível pelo Brasil (não só concorrentes diretos de um bairro específico) estão fazendo de diferente — promoções, fidelização, parcerias, redes sociais, atendimento. A partir apenas dos fatos presentes nos trechos, extraia até 6 tendências/ideias concretas que o posto de bairro descrito abaixo (unidade única, sem loja de conveniência nem lavagem) poderia adaptar para si. Nunca invente fatos que não estejam nos trechos. Responda em JSON válido: {"trends": [{"title": string curto, "category": uma palavra como Promoção/Fidelização/Redes sociais/Parceria/Atendimento, "description": frase explicando o que foi observado em outros postos e como aplicar no negócio descrito}]}.',
      },
      {
        role: "user",
        content: `Contexto do negócio:\n${BUSINESS_CONTEXT}\n\nTrechos encontrados na web sobre outros postos de combustível:\n${sourceText}`,
      },
    ],
    response_format: { type: "json_object" },
  });

  try {
    const parsed = JSON.parse(response.choices[0]?.message?.content ?? "{}");
    if (!Array.isArray(parsed.trends)) return [];
    return parsed.trends
      .filter(
        (t: unknown): t is MarketTrendItem =>
          typeof t === "object" &&
          t !== null &&
          typeof (t as MarketTrendItem).title === "string" &&
          typeof (t as MarketTrendItem).description === "string" &&
          typeof (t as MarketTrendItem).category === "string",
      )
      .slice(0, 6);
  } catch {
    return [];
  }
}

export async function fetchMarketTrends(): Promise<MarketTrendItem[]> {
  if (!isTavilyConfigured()) return [];

  const resultsPerQuery = await Promise.all(TREND_QUERIES.map((query) => searchWeb(query)));
  const results = resultsPerQuery.flat();

  return summarizeTrends(results);
}
