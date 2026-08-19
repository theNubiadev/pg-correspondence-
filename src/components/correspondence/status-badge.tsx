import type { CorrespondenceStatus } from "@prisma/client";

import { cn } from "@/lib/utils";
import { STATUS_META } from "@/lib/constants";

export function StatusBadge({
  status,
  className,
  size = "default",
}: {
  status: CorrespondenceStatus;
  className?: string;
  size?: "default" | "sm";
}) {
  const meta = STATUS_META[status];

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border font-medium whitespace-nowrap",
        size === "sm"
          ? "px-2 py-0.5 text-[0.6875rem]"
          : "px-2.5 py-1 text-xs",
        className,
      )}
      style={{
        borderColor: `color-mix(in oklab, var(${meta.token}) 28%, transparent)`,
        backgroundColor: `color-mix(in oklab, var(${meta.token}) 10%, transparent)`,
        color: `var(${meta.token})`,
      }}
      title={meta.description}
    >
      <span
        aria-hidden="true"
        className="size-1.5 shrink-0 rounded-full"
        style={{ backgroundColor: `var(${meta.token})` }}
      />
      {meta.label}
    </span>
  );
}
