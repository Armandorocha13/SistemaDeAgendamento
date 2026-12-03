import { ptBR } from "date-fns/locale";
import { CalendarCheck } from "lucide-react";
import { Calendar } from "@/components/ui/calendar";
import { Card } from "@/components/ui/card";
import { StepHeader } from "./step-header";

interface DateStepProps {
  selectedDate: Date | undefined;
  selectedDateLabel: string;
  isDateDisabled: (date: Date) => boolean;
  onSelectDate: (date: Date | undefined) => void;
  onBack: () => void;
}

export function DateStep({
  selectedDate,
  selectedDateLabel,
  isDateDisabled,
  onSelectDate,
  onBack,
}: DateStepProps) {
  return (
    <section className="space-y-5">
      <StepHeader
        onBack={onBack}
        title="Qual dia é melhor para você?"
        description="Toque em um dos dias em verde."
      />

      <Card className="items-center gap-4 rounded-2xl p-3 shadow-xs sm:p-5">
        <Calendar
          mode="single"
          locale={ptBR}
          selected={selectedDate}
          onSelect={onSelectDate}
          disabled={isDateDisabled}
          startMonth={new Date()}
          modifiers={{ available: (date) => !isDateDisabled(date) }}
          modifiersClassNames={{
            available:
              "[&>button]:bg-sage-surface [&>button]:font-bold [&>button]:text-sage-text",
          }}
          classNames={{
            weekdays: "flex gap-1",
            week: "mt-1 flex w-full gap-1",
            disabled: "text-muted-foreground opacity-40 line-through",
            today: "rounded-md ring-2 ring-primary/40",
          }}
          className="w-full bg-transparent p-0 [--cell-size:--spacing(10)] sm:[--cell-size:--spacing(12)]"
        />

        <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-sm">
          <span className="flex items-center gap-2">
            <span className="flex size-6 items-center justify-center rounded-md bg-sage-surface text-xs font-bold text-sage-text">
              12
            </span>
            Disponível
          </span>
          <span className="flex items-center gap-2 text-muted-foreground">
            <span className="flex size-6 items-center justify-center rounded-md text-xs line-through opacity-60">
              12
            </span>
            Sem vagas / Fechado
          </span>
        </div>
      </Card>

      {selectedDateLabel && (
        <div className="flex items-center gap-3 rounded-2xl border-2 border-primary bg-sage-surface p-4">
          <CalendarCheck className="size-6 shrink-0 text-primary" />
          <div>
            <p className="text-sm text-sage-text">Dia escolhido</p>
            <p className="text-lg font-extrabold text-foreground">
              {selectedDateLabel}
            </p>
          </div>
        </div>
      )}
    </section>
  );
}
