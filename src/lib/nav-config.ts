import type { LucideIcon } from "lucide-react";
import {
  CalendarDays,
  CheckCircle2,
  ClipboardCheck,
  FolderOpen,
  Image as ImageIcon,
  LayoutDashboard,
  PartyPopper,
  PlusCircle,
  Settings,
  Sparkles,
  TrendingUp,
} from "lucide-react";

export type NavItem = {
  label: string;
  href: string;
  icon: LucideIcon;
  badgeKey?: "pendingApproval";
};

export type NavGroup = {
  title: string;
  items: NavItem[];
};

export const NAV_GROUPS: NavGroup[] = [
  {
    title: "Planejamento",
    items: [
      { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
      { label: "Calendário", href: "/calendar", icon: CalendarDays },
      { label: "Tendências & Mercado", href: "/trends", icon: TrendingUp },
      { label: "Datas Comemorativas", href: "/holidays", icon: PartyPopper },
    ],
  },
  {
    title: "Criação de Conteúdo",
    items: [
      { label: "Criar Post", href: "/posts/new", icon: PlusCircle },
      { label: "Geração de Imagem por IA", href: "/posts/new/ai", icon: Sparkles },
      { label: "Personalização de Foto", href: "/posts/new/photo", icon: ImageIcon },
      { label: "Biblioteca de Mídia", href: "/media", icon: FolderOpen },
    ],
  },
  {
    title: "Gestão",
    items: [
      {
        label: "Fila de Aprovação",
        href: "/approval",
        icon: ClipboardCheck,
        badgeKey: "pendingApproval",
      },
      { label: "Publicados", href: "/published", icon: CheckCircle2 },
      { label: "Configurações", href: "/settings", icon: Settings },
    ],
  },
];
