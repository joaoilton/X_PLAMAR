import type { ReactNode } from "react";

export function PageHeader({
  title,
  description,
  actions,
}: {
  title?: string;
  description?: string;
  actions?: ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        {title ? <h1 className="text-xl font-semibold text-foreground">{title}</h1> : null}
        {description ? (
          <p className={title ? "mt-1 text-sm text-muted-foreground" : "text-sm text-muted-foreground"}>
            {description}
          </p>
        ) : null}
      </div>
      {actions ? <div className="flex shrink-0 flex-wrap gap-2">{actions}</div> : null}
    </div>
  );
}
