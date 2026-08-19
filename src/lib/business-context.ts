export const BUSINESS_CONTEXT = `
Posto Neópolis é um posto de combustíveis de unidade única (não é rede), localizado no bairro
Neópolis, em Natal/RN. Tem 4 bombas, 2 quadras e 2 sêxtuplas, e 20 funcionários. Além de
combustível, vende produtos agregados: óleo lubrificante, filtros, aditivos e graxas, e faz troca
de óleo. Não tem loja de conveniência nem lavagem de carros. O maior desafio competitivo é a
concorrência de redes de postos maiores (como Posto Novo Horizonte e Posto Monte Belo), que têm
mais escala. A comunicação é feita pelo Instagram e por ações locais no próprio posto. O tom deve
soar humano, confiável e próximo da comunidade do bairro — nunca robótico ou genérico.
`.trim();

export const LOYALTY_APP_CONTEXT = `
O posto tem um aplicativo de fidelidade próprio. O cliente ganha 1 ponto por litro de combustível
comum abastecido, e 2 pontos por litro de combustível aditivado. Os pontos acumulados podem ser
trocados por prêmios e descontos dentro do próprio app.

O dono do posto programa manualmente campanhas dentro do app — elas NÃO ficam todas ativas o tempo
todo, são ligadas/desligadas conforme a data. As mecânicas disponíveis são:
- Sorteio entre os clientes participantes.
- Pontos vezes X (ex: pontos em dobro/triplo por um período).
- Desconto de centavos por litro abastecido.
- Desconto de um valor cheio (ex: R$ 20 de desconto).
- Roleta de prêmios, usando o mesmo catálogo de prêmios do resgate por pontos.
Exemplo real já em uso: campanha de aniversário do cliente, em que ele ganha um desconto no dia do
próprio aniversário.
`.trim();

export const FEED_STYLE_PROMPT = `
Estilo visual real do feed de Instagram do posto (referência a seguir à risca em qualquer prompt de
geração de imagem):
- Logo: emblema circular verde com uma folha/gota estilizada e a marca "NPL".
- Fotografia: funcionários uniformizados (camisa polo azul, colete e boné verde) fotografados no
  ambiente real do posto — bombas, pista, área de atendimento — em estilo documental/fotografia de
  evento, nunca still de banco de imagens ou still genérico de estúdio.
- Tipografia: texto grande, bold, branco ou amarelo, sans-serif condensada, quase sempre disposto
  na diagonal ou sobre um bloco de cor sólida.
- Elementos gráficos: faixas/blocos diagonais em verde, selos circulares estilo "Vencedor" usados
  para prêmios, promoções ou destaque de funcionário do mês, ícones de check (✔) em listas.
- Tom geral: humano, próximo, caloroso, comemorativo — nunca genérico ou robótico.
`.trim();

export const BRAND_COLORS = {
  primary: "#004399",
  secondary: "#00A972",
};

export const TONE_LABELS: Record<"SERIO" | "DESCONTRAIDO", string> = {
  SERIO: "sério e institucional",
  DESCONTRAIDO: "descontraído e próximo",
};
