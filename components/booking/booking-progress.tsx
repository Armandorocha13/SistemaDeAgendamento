import { Check } from "lucide-react";
import { cn } from "@/lib/utils";
import type { BookingStep } from "./booking-types";

const STEPS: { step: BookingStep; label: string }[] = [
  { step: 1, label: "Serviço" },
  { step: 2, label: "Data" },
  { step: 3, label: "Horário" },
  { step: 4, label: "Confirmar" },
];

export function BookingProgress({ currentStep }: { currentStep: BookingStep }) {
  return (
    <nav aria-label="Etapas do agendamento" className="space-y-2">
      <p className="text-sm font-semibold text-muted-foreground">
        Passo {currentStep} de {STEPS.length}
      </p>
      <ol className="grid grid-cols-4 gap-1.5">
        {STEPS.map(({ step, label }) => {
          const isCompleted = step < currentStep;
          const isCurrent = step === currentStep;
          return (
            <li
              key={step}
              aria-current={isCurrent ? "step" : undefined}
              className="space-y-1.5"
            >
              <div
                className={cn(
                  "h-2 rounded-full",
                  isCompleted || isCurrent ? "bg-primary" : "bg-border",
                )}
              />
              <p
                className={cn(
                  "flex items-center gap-1 text-xs font-bold sm:text-sm",
                  isCurrent && "text-foreground",
                  isCompleted && "text-sage-text",
                  !isCurrent && !isCompleted && "text-muted-foreground",
                )}
              >
                {isCompleted && <Check className="size-3.5 shrink-0" />}
                <span className="truncate">
                  {step}. {label}
                </span>
              </p>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
