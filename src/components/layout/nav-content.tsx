"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { LogoBadge } from "@/components/brand/logo-badge";
import { NAV_GROUPS } from "@/lib/nav-config";
import { cn } from "@/lib/utils";

export function NavContent({
  onNavigate,
  pendingApprovalCount = 0,
}: {
  onNavigate?: () => void;
  pendingApprovalCount?: number;
}) {
  const pathname = usePathname();

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-2.5 border-b border-sidebar-border px-5 py-[22px]">
        <LogoBadge />
        <div className="leading-tight">
          <p className="text-[15px] font-extrabold tracking-tight text-sidebar-foreground">
            Posto Neópolis
          </p>
          <p className="text-[11px] font-medium text-sidebar-foreground/60">
            Sistema de Marketing
          </p>
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto px-2.5 pt-3.5 pb-4">
        {NAV_GROUPS.map((group) => (
          <div key={group.title} className="mb-3.5">
            <p className="mb-1.5 px-3 text-[10.5px] font-bold tracking-wider text-sidebar-foreground/45 uppercase">
              {group.title}
            </p>
            <ul className="flex flex-col gap-0.5">
              {group.items.map((item) => {
                const isActive =
                  pathname === item.href ||
                  (item.href !== "/dashboard" && pathname.startsWith(item.href));
                const Icon = item.icon;
                const badgeCount = item.badgeKey === "pendingApproval" ? pendingApprovalCount : 0;
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={onNavigate}
                      className={cn(
                        "flex items-center gap-2 rounded-lg px-3 py-2.5 text-[13.5px] transition-colors",
                        isActive
                          ? "bg-sidebar-primary font-bold text-sidebar-primary-foreground"
                          : "font-medium text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
                      )}
                    >
                      <Icon className="size-4 shrink-0" />
                      <span className="flex-1 truncate">{item.label}</span>
                      {badgeCount > 0 ? (
                        <span className="flex min-w-[18px] shrink-0 items-center justify-center rounded-full bg-brand-green px-1.5 py-0.5 text-[11px] font-bold text-white">
                          {badgeCount}
                        </span>
                      ) : null}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>
    </div>
  );
}
