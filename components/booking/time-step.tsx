import { Loader2, Moon, Sun, Sunrise } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  groupTimeSlotsByPeriod,
  type TimeSlotPeriodGroup,
} from "@/lib/schedule-utils";
import { StepHeader } from "./step-header";

const PERIOD_ICONS: Record<TimeSlotPeriodGroup["key"], typeof Sun> = {
  manha: Sunrise,
  tarde: Sun,
  noite: Moon,
};

interface TimeStepProps {
  selectedDateLabel: string;
  slots: string[];
  isLoading: boolean;
  selectedTime: string;
  onSelectTime: (time: string) => void;
  onBack: () => void;
}

export function TimeStep({
  selectedDateLabel,
  slots,
  isLoading,
  selectedTime,
  onSelectTime,
  onBack,
}: TimeStepProps) {
  const periodGroups = groupTimeSlotsByPeriod(slots);

  return (
    <section className="space-y-5">
      <StepHeader
        onBack={onBack}
        title="Qual horário?"
        description={`Horários livres para ${selectedDateLabel}.`}
      />

      {isLoading ? (
        <div className="flex items-center justify-center gap-3 rounded-2xl border bg-card py-14 text-base text-muted-foreground">
          <Loader2 className="size-5 animate-spin text-primary" />
          <span>Procurando horários livres...</span>
        </div>
      ) : periodGroups.length === 0 ? (
        <div className="space-y-4 rounded-2xl border border-dashed bg-card p-8 text-center">
          <p className="text-lg font-bold text-foreground">
            Não tem mais horário livre neste dia
          </p>
          <p className="text-base text-muted-foreground">
            Volte e escolha outro dia no calendário.
          </p>
          <Button
            size="lg"
            onClick={onBack}
            className="h-12 rounded-xl px-6 text-base font-bold"
          >
            Escolher outro dia
          </Button>
        </div>
      ) : (
        <div className="space-y-6">
          {periodGroups.map((group) => {
            const Icon = PERIOD_ICONS[group.key];
            return (
              <div key={group.key} className="space-y-3">
                <h3 className="flex items-center gap-2 text-base font-bold text-foreground">
                  <Icon className="size-5 text-primary" />
                  {group.label}
                </h3>
                <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-4 md:grid-cols-5">
                  {group.slots.map((slot) => {
                    const isSelected = selectedTime === slot;
                    return (
                      <Button
                        key={slot}
                        type="button"
                        variant={isSelected ? "default" : "outline"}
                        onClick={() => onSelectTime(slot)}
                        aria-pressed={isSelected}
                        className="h-14 rounded-xl border-2 text-lg font-bold"
                      >
                        {slot}
                      </Button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
