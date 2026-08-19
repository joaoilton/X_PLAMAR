import "dotenv/config";
import { config } from "dotenv";
config({ path: ".env.local", override: true });

import bcrypt from "bcryptjs";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

const HOLIDAYS = [
  {
    name: "Volta às Aulas",
    month: 1,
    day: 20,
    suggestedAction:
      "Campanha de revisão preventiva antes da rotina de levar/buscar os filhos na escola: troca de óleo, filtros e checagem de fluidos. Reforce segurança no trajeto escolar.",
  },
  {
    name: "Carnaval (viagens de estrada)",
    month: 2,
    day: 10,
    suggestedAction:
      "Movimento de viajantes passando por Natal/RN. Destaque checklist pré-viagem: pneus, óleo, fluidos e abastecimento completo antes de pegar a estrada.",
  },
  {
    name: "Páscoa / Semana Santa (viagens)",
    month: 4,
    day: 1,
    suggestedAction:
      "Feriado prolongado com deslocamentos. Sugira revisão rápida antes da viagem e promoção combinada de troca de óleo + combustível.",
  },
  {
    name: "Dia do Trabalhador",
    month: 5,
    day: 1,
    suggestedAction:
      "Feriado com viagens curtas e passeios. Post institucional agradecendo a equipe do posto e destacando atendimento de qualidade.",
  },
  {
    name: "Férias de Julho",
    month: 7,
    day: 1,
    suggestedAction:
      "Alta temporada de viagens em família. Campanha de checklist de viagem segura e produtos agregados (óleo, aditivo, graxa).",
  },
  {
    name: "Dia do Motorista",
    month: 7,
    day: 25,
    suggestedAction:
      "Homenagem a caminhoneiros e motoristas profissionais, público frequente do posto. Considere uma ação local (brinde, café) além do post.",
  },
  {
    name: "Dia dos Pais",
    month: 8,
    day: 10,
    suggestedAction:
      "Combo/presente para pais motoristas: kit troca de óleo + revisão com desconto. Tom caloroso, foco em cuidado com a família.",
  },
  {
    name: "Independência do Brasil",
    month: 9,
    day: 7,
    suggestedAction:
      "Feriado nacional com viagens curtas. Post institucional com cores verde e amarelo combinadas à identidade do posto.",
  },
  {
    name: "Dia do Cliente",
    month: 9,
    day: 15,
    suggestedAction:
      "Agradecimento aos clientes fiéis do bairro Neópolis. Considere brinde simbólico ou desconto pontual em produtos agregados.",
  },
  {
    name: "Dia das Crianças",
    month: 10,
    day: 12,
    suggestedAction:
      "Feriado com famílias se deslocando. Post leve e descontraído, foco em segurança no trânsito com crianças no carro.",
  },
  {
    name: "Black Friday",
    month: 11,
    day: 28,
    suggestedAction:
      "Promoção pontual em óleo lubrificante, filtros ou aditivos. Deixe claro que é por tempo/estoque limitado.",
  },
  {
    name: "Natal",
    month: 12,
    day: 25,
    suggestedAction:
      "Mensagem institucional de fim de ano à comunidade do bairro Neópolis. Reforce cuidado com o carro antes das viagens de fim de ano.",
  },
  {
    name: "Réveillon",
    month: 12,
    day: 31,
    suggestedAction:
      "Post de fechamento de ano agradecendo clientes e equipe, com desejo de boas-vindas ao ano novo.",
  },
];

const TRENDS = [
  {
    title: "Consumidor compara preço de combustível pelo app antes de abastecer",
    description:
      "Apps de comparação de preço (ex: comunidades locais, grupos de WhatsApp/bairro) influenciam a escolha do posto. Manter o preço visível e atualizado nas redes sociais ajuda a competir com redes maiores.",
    category: "combustiveis",
  },
  {
    title: "Troca de óleo como serviço de fidelização",
    description:
      "Postos independentes têm ganhado clientes recorrentes ao posicionar a troca de óleo como um serviço de confiança e conveniência, não só um produto — lembretes por WhatsApp/Instagram sobre a próxima troca aumentam retorno.",
    category: "autopecas",
  },
  {
    title: "Sazonalidade de viagens aumenta demanda por checklist automotivo",
    description:
      "Em períodos de feriado prolongado e férias, cresce a busca por 'revisão antes de viajar'. Conteúdo educativo (checklist) tende a ter bom engajamento nesses períodos.",
    category: "sazonalidade",
  },
];

async function main() {
  const username = process.env.ADMIN_USERNAME;
  const password = process.env.ADMIN_PASSWORD;

  if (!username || !password) {
    throw new Error(
      "Defina ADMIN_USERNAME e ADMIN_PASSWORD em .env.local antes de rodar o seed.",
    );
  }

  const passwordHash = await bcrypt.hash(password, 12);

  await prisma.adminUser.upsert({
    where: { username },
    update: { passwordHash },
    create: { username, passwordHash },
  });
  console.log(`Usuário administrador "${username}" pronto.`);

  await prisma.settings.upsert({
    where: { id: "settings" },
    update: {},
    create: { id: "settings" },
  });
  console.log("Configurações padrão criadas.");

  for (const holiday of HOLIDAYS) {
    const existing = await prisma.holiday.findFirst({ where: { name: holiday.name } });
    if (existing) {
      await prisma.holiday.update({ where: { id: existing.id }, data: holiday });
    } else {
      await prisma.holiday.create({ data: holiday });
    }
  }
  console.log(`${HOLIDAYS.length} datas comemorativas carregadas.`);

  const trendCount = await prisma.marketTrend.count();
  if (trendCount === 0) {
    await prisma.marketTrend.createMany({
      data: TRENDS.map((t) => ({ ...t, source: "MANUAL" as const })),
    });
    console.log(`${TRENDS.length} tendências iniciais carregadas.`);
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
