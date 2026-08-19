import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export type PostStatus = "DRAFT" | "PENDING_APPROVAL" | "APPROVED" | "PUBLISHED";

const STATUS_CONFIG: Record<PostStatus, { label: string; className: string }> = {
  DRAFT: { label: "Rascunho", className: "bg-muted text-muted-foreground" },
  PENDING_APPROVAL: { label: "Aguardando aprovação", className: "bg-amber-100 text-amber-900" },
  APPROVED: { label: "Aprovado", className: "bg-success/15 text-success" },
  PUBLISHED: { label: "Publicado", className: "bg-brand-blue/10 text-brand-blue" },
};

export function StatusBadge({ status, className }: { status: PostStatus; className?: string }) {
  const config = STATUS_CONFIG[status];
  return (
    <Badge variant="outline" className={cn("border-transparent font-medium", config.className, className)}>
      {config.label}
    </Badge>
  );
}
