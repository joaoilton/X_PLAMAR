"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Menu, PlusCircle } from "lucide-react";

import { NavContent } from "@/components/layout/nav-content";
import { SignOutButton } from "@/components/layout/sign-out-button";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { getPageTitle } from "@/lib/page-titles";

export function TopHeader({ pendingApprovalCount }: { pendingApprovalCount: number }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const title = getPageTitle(pathname);
  const isCreatePostPage = pathname.startsWith("/posts/new");

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center gap-3.5 border-b border-border bg-card px-4 md:px-7">
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetTrigger
          render={<Button variant="outline" size="icon" className="md:hidden" aria-label="Abrir menu" />}
        >
          <Menu className="size-[18px]" />
        </SheetTrigger>
        <SheetContent side="left" className="w-72 bg-sidebar p-0">
          <SheetTitle className="sr-only">Menu de navegação</SheetTitle>
          <div className="flex h-full flex-col">
            <NavContent onNavigate={() => setOpen(false)} pendingApprovalCount={pendingApprovalCount} />
            <div className="border-t border-sidebar-border p-3">
              <SignOutButton />
            </div>
          </div>
        </SheetContent>
      </Sheet>

      <h1 className="flex-1 truncate text-[17px] font-bold text-foreground md:text-[19px]">
        {title}
      </h1>

      {isCreatePostPage ? null : (
        <Button render={<Link href="/posts/new" />}>
          <PlusCircle /> <span className="hidden sm:inline">Criar novo post</span>
        </Button>
      )}
    </header>
  );
}
