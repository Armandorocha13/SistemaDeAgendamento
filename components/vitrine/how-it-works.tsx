import { CalendarClock, CircleCheck, ListChecks } from "lucide-react";

const STEPS = [
  {
    icon: ListChecks,
    title: "Escolha o serviço",
    description: "Veja os serviços, o tempo e o valor de cada um.",
  },
  {
    icon: CalendarClock,
    title: "Escolha dia e horário",
    description: "Só aparecem os horários que estão livres.",
  },
  {
    icon: CircleCheck,
    title: "Confirme com seu WhatsApp",
    description: "Sem senha e sem baixar nenhum aplicativo.",
  },
];

export function HowItWorks() {
  return (
    <section className="space-y-4 rounded-2xl border bg-card p-5 shadow-xs">
      <h2 data-split className="text-lg font-bold text-foreground">Como funciona</h2>
      <ol data-stagger className="grid gap-4 sm:grid-cols-3">
        {STEPS.map((step, index) => {
          const Icon = step.icon;
          return (
            <li key={step.title} className="flex items-start gap-3.5">
              <span className="relative flex size-12 shrink-0 items-center justify-center rounded-xl bg-sage-surface text-sage-text">
                <Icon className="size-6" />
                <span className="absolute -top-1.5 -right-1.5 flex size-5 items-center justify-center rounded-full bg-brand-highlight text-xs font-bold text-brand-tile">
                  {index + 1}
                </span>
              </span>
              <span className="space-y-0.5">
                <span className="block text-base font-bold text-foreground">
                  {step.title}
                </span>
                <span className="block text-sm text-muted-foreground">
                  {step.description}
                </span>
              </span>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
