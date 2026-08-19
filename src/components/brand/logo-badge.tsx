import { Fuel } from "lucide-react";

import { cn } from "@/lib/utils";

export function LogoBadge({
  className,
  size = "default",
}: {
  className?: string;
  size?: "default" | "lg";
}) {
  return (
    <div
      className={cn(
        "flex shrink-0 items-center justify-center rounded-xl bg-brand-blue text-white shadow-sm",
        size === "lg" ? "size-14" : "size-9",
        className,
      )}
    >
      <Fuel className={size === "lg" ? "size-7" : "size-5"} strokeWidth={2.25} />
    </div>
  );
}
