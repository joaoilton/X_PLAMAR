import type { ReactNode } from "react";

import { AppSidebar } from "@/components/layout/app-sidebar";
import { TopHeader } from "@/components/layout/top-header";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function AppLayout({ children }: { children: ReactNode }) {
  const pendingApprovalCount = await prisma.post.count({ where: { status: "PENDING_APPROVAL" } });

  return (
    <div className="min-h-screen bg-background">
      <AppSidebar pendingApprovalCount={pendingApprovalCount} />
      <div className="flex min-h-screen flex-col md:pl-64">
        <TopHeader pendingApprovalCount={pendingApprovalCount} />
        <main className="flex-1 p-4 md:p-8">{children}</main>
      </div>
    </div>
  );
}
