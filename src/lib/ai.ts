import "server-only";

import OpenAI from "openai";

import { BUSINESS_CONTEXT, FEED_STYLE_PROMPT, TONE_LABELS } from "@/lib/business-context";

export type Tone = "SERIO" | "DESCONTRAIDO";

let client: OpenAI | null = null;

function getClient() {
  if (client) return client;
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    throw new Error(
      "OPENAI_API_KEY não configurada. Adicione a chave em .env.local (veja Configurações).",
    );
  }
  client = new OpenAI({ apiKey });
  return client;
}

export function isOpenAiConfigured() {
  return Boolean(process.env.OPENAI_API_KEY);
}

export async function generateCaption(params: {
  theme: string;
  tone: Tone;
  extraNotes?: string;
}): Promise<string> {
  const { theme, tone, extraNotes } = params;

  const response = await getClient().chat.completions.create({
    model: "gpt-4o-mini",
    temperature: 0.8,
    messages: [
      {
        role: "system",
        content: `Você escreve legendas de Instagram para o Posto Neópolis. ${BUSINESS_CONTEXT}\n\nEscreva em português do Brasil, em tom ${TONE_LABELS[tone]}. Use no máximo 3 parágrafos curtos, inclua 1 chamada para ação clara (visitar o posto, aproveitar a promoção, etc.) e finalize com 3 a 6 hashtags relevantes (inclua #PostoNeopolis e #Natal quando fizer sentido). Não use emojis em excesso — no máximo 2 a 3 no total.`,
      },
      {
        role: "user",
        content: `Tema do post: ${theme}${extraNotes ? `\nObservações adicionais: ${extraNotes}` : ""}`,
      },
    ],
  });

  return response.choices[0]?.message?.content?.trim() ?? "";
}

export async function generatePostImages(params: {
  theme: string;
  tone: Tone;
  count: number;
}): Promise<Buffer[]> {
  const { theme, tone, count } = params;

  const prompt = `Fotografia publicitária profissional para um posto de combustíveis de bairro chamado
Posto Neópolis, em Natal/RN, Brasil. Tema do post: "${theme}". Tom visual ${TONE_LABELS[tone]}.

${FEED_STYLE_PROMPT}

Composição adequada para Instagram, com bastante espaço negativo (respiro) na parte inferior da
imagem para permitir a inclusão de uma faixa de marca por cima. Sem texto, sem logotipos, sem
marcas d'água, sem letras — a tipografia e os elementos gráficos descritos acima são aplicados
depois, por cima da foto.`;

  const response = await getClient().images.generate({
    model: "gpt-image-1",
    prompt,
    n: count,
    size: "1024x1024",
  });

  const images = response.data ?? [];
  return images
    .filter((img) => Boolean(img.b64_json))
    .map((img) => Buffer.from(img.b64_json as string, "base64"));
}
