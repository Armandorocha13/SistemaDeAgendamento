import { Badge } from "@/components/ui/badge";
import {
  BOOKING_STATUS_LABELS,
  SUBSCRIPTION_STATUS_LABELS,
} from "@/lib/constants";
import { cn } from "@/lib/utils";

export function BookingStatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    pendente: "bg-amber-surface text-amber-text border-amber/40",
    confirmado: "bg-sage-surface text-sage-text border-sage/40",
    concluido: "bg-primary text-primary-foreground border-primary",
    cancelado: "bg-coral-surface text-coral-text border-coral/40",
  };

  return (
    <Badge
      variant="outline"
      className={cn("font-semibold", styles[status] ?? styles.pendente)}
    >
      {BOOKING_STATUS_LABELS[status] ?? status}
    </Badge>
  );
}

export function SubscriptionStatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    teste: "bg-amber-surface text-amber-text border-amber/40",
    ativo: "bg-sage-surface text-sage-text border-sage/40",
    vencido: "bg-coral-surface text-coral-text border-coral/40",
  };

  return (
    <Badge
      variant="outline"
      className={cn("font-semibold", styles[status] ?? styles.teste)}
    >
      {SUBSCRIPTION_STATUS_LABELS[status] ?? status}
    </Badge>
  );
}
