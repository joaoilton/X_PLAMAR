const PAGE_TITLES: { prefix: string; title: string }[] = [
  { prefix: "/dashboard", title: "Dashboard" },
  { prefix: "/calendar", title: "Calendário de Conteúdo" },
  { prefix: "/trends", title: "Tendências & Mercado" },
  { prefix: "/holidays", title: "Datas Comemorativas" },
  { prefix: "/posts/new/ai", title: "Geração de Imagem por IA" },
  { prefix: "/posts/new/photo", title: "Personalização de Foto" },
  { prefix: "/posts/new", title: "Criar Post" },
  { prefix: "/media", title: "Biblioteca de Mídia" },
  { prefix: "/approval", title: "Fila de Aprovação" },
  { prefix: "/published", title: "Publicados" },
  { prefix: "/settings", title: "Configurações" },
  { prefix: "/posts/", title: "Detalhes do Post" },
];

export function getPageTitle(pathname: string): string {
  for (const { prefix, title } of PAGE_TITLES) {
    if (pathname.startsWith(prefix)) return title;
  }
  return "Posto Neópolis";
}
