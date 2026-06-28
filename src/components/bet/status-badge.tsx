import { CheckCircle2, Clock3, XCircle } from "lucide-react";

import type { BetStatus } from "@/types";
import { STATUS_LABEL } from "@/lib/format";
import { Badge } from "@/components/ui/badge";

const CONFIG: Record<
  BetStatus,
  { variant: "won" | "lost" | "pending"; icon: typeof Clock3 }
> = {
  WON: { variant: "won", icon: CheckCircle2 },
  LOST: { variant: "lost", icon: XCircle },
  PENDING: { variant: "pending", icon: Clock3 },
};

export function StatusBadge({ status }: { status: BetStatus }) {
  const { variant, icon: Icon } = CONFIG[status];
  return (
    <Badge variant={variant}>
      <Icon className="size-3" />
      {STATUS_LABEL[status]}
    </Badge>
  );
}
