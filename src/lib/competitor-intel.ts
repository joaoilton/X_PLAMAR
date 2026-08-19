import "server-only";

import OpenAI from "openai";

import { fetchGooglePlaceRating, isTavilyConfigured, searchWeb } from "@/lib/search";

export const COMPETITORS = {
  NOVO_HORIZONTE: {
    label: "Posto Novo Horizonte",
    searchQuery: "Posto Novo Horizonte Natal RN preço combustível promoção",
    placeQuery: "Posto Novo Horizonte, Natal, RN",
  },
  MONTE_BELO: {
    label: "Posto Monte Belo",
    searchQuery: "Posto Monte Belo Natal RN preço combustível promoção",
    placeQuery: "Posto Monte Belo, Natal, RN",
  },
} as const;

export type CompetitorKey = keyof typeof COMPETITORS;

export type CompetitorIntel = {
  fuelPriceInfo: string | null;
  promotions: string | null;
  googleRating: number | null;
  googleReviewCount: number | null;
  sourceUrls: string[];
};

async function summarizeFindings(
  competitorLabel: string,
  results: { title: string; url: string; content: string }[],
): Promise<{ fuelPriceInfo: string | null; promotions: string | null }> {
  if (results.length === 0) {
    return { fuelPriceInfo: null, promotions: null };
  }

  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    // Sem chave de IA para resumir: devolve os trechos brutos encontrados.
    const raw = results.map((r) => `${r.title}: ${r.content}`).join("\n").slice(0, 600);
    return { fuelPriceInfo: raw, promotions: null };
  }

  const client = new OpenAI({ apiKey });
  const sourceText = results
    .map((r, i) => `[${i + 1}] ${r.title}\n${r.content}`)
    .join("\n\n")
    .slice(0, 6000);

  const response = await client.chat.completions.create({
    model: "gpt-4o-mini",
    temperature: 0.2,
    messages: [
      {
        role: "system",
        content:
          "Você analisa resultados de busca na web sobre um posto de combustíveis concorrente e extrai apenas fatos objetivos mencionados nos textos. Nunca invente números ou promoções que não estejam explicitamente nos trechos. Responda em JSON válido com as chaves \"fuelPriceInfo\" (string curta com preços/observações sobre combustível, ou null) e \"promotions\" (string curta sobre promoções/ações, ou null).",
      },
      {
        role: "user",
        content: `Concorrente: ${competitorLabel}\n\nTrechos encontrados na web:\n${sourceText}`,
      },
    ],
    response_format: { type: "json_object" },
  });

  try {
    const parsed = JSON.parse(response.choices[0]?.message?.content ?? "{}");
    return {
      fuelPriceInfo: typeof parsed.fuelPriceInfo === "string" ? parsed.fuelPriceInfo : null,
      promotions: typeof parsed.promotions === "string" ? parsed.promotions : null,
    };
  } catch {
    return { fuelPriceInfo: null, promotions: null };
  }
}

export async function fetchCompetitorIntel(competitor: CompetitorKey): Promise<CompetitorIntel> {
  const config = COMPETITORS[competitor];

  let results: { title: string; url: string; content: string }[] = [];
  if (isTavilyConfigured()) {
    results = await searchWeb(config.searchQuery);
  }

  const [{ fuelPriceInfo, promotions }, rating] = await Promise.all([
    summarizeFindings(config.label, results),
    fetchGooglePlaceRating(config.placeQuery),
  ]);

  return {
    fuelPriceInfo,
    promotions,
    googleRating: rating?.rating ?? null,
    googleReviewCount: rating?.reviewCount ?? null,
    sourceUrls: results.map((r) => r.url),
  };
}
