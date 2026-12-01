import { cn, getStatusBadge } from "@/lib/utils";

interface AccountStatusBadgeProps {
  status: string;
}

export function AccountStatusBadge({ status }: AccountStatusBadgeProps) {
  const badge = getStatusBadge(status);

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium border",
        badge.className,
      )}
    >
      <span className={cn("w-1.5 h-1.5 rounded-full", badge.dotClassName)} />
      {badge.label}
    </span>
  );
}
