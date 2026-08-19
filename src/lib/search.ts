import "server-only";

export function isTavilyConfigured() {
  return Boolean(process.env.TAVILY_API_KEY);
}

export function isGooglePlacesConfigured() {
  return Boolean(process.env.GOOGLE_PLACES_API_KEY);
}

type TavilyResult = { title: string; url: string; content: string };

export async function searchWeb(query: string): Promise<TavilyResult[]> {
  const apiKey = process.env.TAVILY_API_KEY;
  if (!apiKey) {
    throw new Error("TAVILY_API_KEY não configurada.");
  }

  const res = await fetch("https://api.tavily.com/search", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      api_key: apiKey,
      query,
      search_depth: "basic",
      max_results: 5,
      include_answer: false,
    }),
  });

  if (!res.ok) {
    throw new Error(`Busca na web falhou (${res.status}).`);
  }

  const data = (await res.json()) as { results?: TavilyResult[] };
  return data.results ?? [];
}

export async function fetchGooglePlaceRating(
  placeQuery: string,
): Promise<{ rating: number | null; reviewCount: number | null } | null> {
  const apiKey = process.env.GOOGLE_PLACES_API_KEY;
  if (!apiKey) return null;

  const res = await fetch("https://places.googleapis.com/v1/places:searchText", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Goog-Api-Key": apiKey,
      "X-Goog-FieldMask": "places.rating,places.userRatingCount,places.displayName",
    },
    body: JSON.stringify({ textQuery: placeQuery, languageCode: "pt-BR" }),
  });

  if (!res.ok) return null;

  const data = (await res.json()) as {
    places?: { rating?: number; userRatingCount?: number }[];
  };

  const place = data.places?.[0];
  if (!place) return null;

  return {
    rating: place.rating ?? null,
    reviewCount: place.userRatingCount ?? null,
  };
}
