import { Check } from "lucide-react";
import { cn } from "@/lib/utils";
const DEFAULT_STEP_LABELS = ["Serviço", "Data", "Horário", "Confirmar"];

export function BookingProgress({
  currentStep,
  stepLabels = DEFAULT_STEP_LABELS,
}: {
  currentStep: number;
  stepLabels?: string[];
}) {
  const steps = stepLabels.map((label, index) => ({ step: index + 1, label }));

  return (
    <nav aria-label="Etapas do agendamento" className="space-y-2">
      <p className="text-sm font-semibold text-muted-foreground">
        Passo {currentStep} de {steps.length}
      </p>
      <ol
        className="grid gap-1.5"
        style={{ gridTemplateColumns: `repeat(${steps.length}, minmax(0, 1fr))` }}
      >
        {steps.map(({ step, label }) => {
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
