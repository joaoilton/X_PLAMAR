import { NavContent } from "@/components/layout/nav-content";
import { SignOutButton } from "@/components/layout/sign-out-button";

export function AppSidebar({ pendingApprovalCount }: { pendingApprovalCount: number }) {
  return (
    <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col bg-sidebar md:flex">
      <NavContent pendingApprovalCount={pendingApprovalCount} />
      <div className="border-t border-sidebar-border p-3">
        <SignOutButton />
      </div>
    </aside>
  );
}
