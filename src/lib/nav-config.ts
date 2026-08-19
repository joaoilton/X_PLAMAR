import type { LucideIcon } from "lucide-react";
import {
  CalendarDays,
  CheckCircle2,
  ClipboardCheck,
  Image as ImageIcon,
  LayoutDashboard,
  PartyPopper,
  PlusCircle,
  Settings,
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
      { label: "Logo da Marca", href: "/media", icon: ImageIcon },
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
