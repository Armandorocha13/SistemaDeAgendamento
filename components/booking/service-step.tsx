import { Check, Clock } from "lucide-react";
import { formatCurrency, formatDuration } from "@/lib/format";
import { cn } from "@/lib/utils";
import { StepHeader } from "./step-header";
import type { BookingServiceItem } from "./booking-types";

interface ServiceStepProps {
  services: BookingServiceItem[];
  selectedServiceIds: string[];
  onToggleService: (serviceId: string) => void;
}

export function ServiceStep({
  services,
  selectedServiceIds,
  onToggleService,
}: ServiceStepProps) {
  return (
    <section className="space-y-5">
      <StepHeader
        backHref="/"
        title="Qual serviço você quer?"
        description="Toque no serviço para escolher. Se quiser, pode escolher mais de um."
      />

      {services.length === 0 ? (
        <p className="rounded-2xl border border-dashed bg-card p-8 text-center text-base text-muted-foreground">
          Este lugar ainda não colocou serviços para agendamento online.
        </p>
      ) : (
        <ul className="space-y-3">
          {services.map((service) => {
            const isSelected = selectedServiceIds.includes(service.id);
            return (
              <li key={service.id}>
                <button
                  type="button"
                  onClick={() => onToggleService(service.id)}
                  aria-pressed={isSelected}
                  className={cn(
                    "flex w-full items-center gap-4 rounded-2xl border-2 bg-card p-4 text-left shadow-xs transition-all outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 sm:p-5",
                    isSelected
                      ? "border-primary bg-sage-surface"
                      : "border-border hover:border-primary/50",
                  )}
                >
                  <span
                    className={cn(
                      "flex size-7 shrink-0 items-center justify-center rounded-full border-2 transition-colors",
                      isSelected
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-input bg-background",
                    )}
                  >
                    {isSelected && <Check className="size-4" />}
                  </span>

                  <span className="min-w-0 flex-1 space-y-1">
                    <span className="block text-lg leading-snug font-bold text-foreground">
                      {service.name}
                    </span>
                    {service.description && (
                      <span className="block text-sm text-muted-foreground">
                        {service.description}
                      </span>
                    )}
                    <span className="flex items-center gap-1.5 text-sm font-medium text-muted-foreground">
                      <Clock className="size-4 text-primary" />
                      Duração: {formatDuration(service.durationMinutes)}
                    </span>
                  </span>

                  <span className="shrink-0 text-lg font-extrabold text-foreground">
                    {formatCurrency(service.priceInCents)}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
