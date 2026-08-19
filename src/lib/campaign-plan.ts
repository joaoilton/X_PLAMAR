import { z } from "zod";

export const CampaignPlanSchema = z.object({
  instagram: z.object({
    resumo: z.string(),
    ideias: z
      .array(
        z.object({
          tipo: z.enum(["foto", "video"]),
          descricao: z.string(),
        }),
      )
      .min(1)
      .max(4),
    patrocinado: z.boolean(),
    valorSugerido: z.string().nullable(),
    duracaoDias: z.number().int().positive(),
    imagePrompt: z.string(),
  }),
  pista: z.object({
    descricao: z.string(),
    mecanica: z.string(),
    comoExecutar: z.string(),
    duracaoDias: z.number().int().positive(),
  }),
  appFidelidade: z.object({
    tipo: z.enum(["sorteio", "pontos_x", "desconto_centavos", "desconto_valor", "roleta", "nenhuma"]),
    descricao: z.string(),
    valorSugerido: z.string().nullable(),
    duracaoDias: z.number().int().positive(),
  }),
});

export type CampaignPlan = z.infer<typeof CampaignPlanSchema>;

export const APP_FIDELIDADE_LABELS: Record<CampaignPlan["appFidelidade"]["tipo"], string> = {
  sorteio: "Sorteio",
  pontos_x: "Pontos em dobro/multiplicador",
  desconto_centavos: "Desconto por litro",
  desconto_valor: "Desconto de valor cheio",
  roleta: "Roleta de prêmios",
  nenhuma: "Nenhuma ação sugerida",
};
