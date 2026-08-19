import "server-only";

import { COMPETITORS, fetchCompetitorIntel, type CompetitorKey } from "@/lib/competitor-intel";
import { fetchMarketTrends } from "@/lib/market-trends";
import { prisma } from "@/lib/prisma";

export async function refreshAllCompetitors() {
  const keys = Object.keys(COMPETITORS) as CompetitorKey[];
  const results = [];

  for (const key of keys) {
    const intel = await fetchCompetitorIntel(key);
    const snapshot = await prisma.competitorSnapshot.create({
      data: {
        competitor: key,
        fuelPriceInfo: intel.fuelPriceInfo,
        promotions: intel.promotions,
        googleRating: intel.googleRating,
        googleReviewCount: intel.googleReviewCount,
        sourceUrls: intel.sourceUrls,
        source: "AUTO",
      },
    });
    results.push(snapshot);
  }

  return results;
}

// Busca tendências entre postos de combustível em geral (não só os concorrentes diretos)
// e substitui o lote anterior gerado automaticamente pela mesma busca.
export async function refreshMarketTrends() {
  const trends = await fetchMarketTrends();

  await prisma.marketTrend.deleteMany({ where: { source: "AUTO" } });

  if (trends.length === 0) return [];

  await prisma.marketTrend.createMany({
    data: trends.map((trend) => ({
      title: trend.title,
      description: trend.description,
      category: trend.category,
      source: "AUTO" as const,
    })),
  });

  return trends;
}
