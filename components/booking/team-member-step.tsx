import { Check, Users } from "lucide-react";
import { ANY_TEAM_MEMBER, WEEKDAYS } from "@/lib/constants";
import { getInitials } from "@/lib/format";
import { cn } from "@/lib/utils";
import { StepHeader } from "./step-header";
import type { BookingTeamMember } from "./booking-types";

interface TeamMemberStepProps {
  teamMembers: BookingTeamMember[];
  selectedChoice: string;
  onSelectChoice: (choice: string) => void;
  onBack: () => void;
}

function describeWorkingDays(workingDays: number[]): string {
  return WEEKDAYS.filter((day) => workingDays.includes(day.value))
    .map((day) => day.short)
    .join(", ");
}

function ChoiceCard({
  isSelected,
  onSelect,
  avatar,
  title,
  description,
}: {
  isSelected: boolean;
  onSelect: () => void;
  avatar: React.ReactNode;
  title: string;
  description: string;
}) {
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={isSelected}
      className={cn(
        "flex w-full items-center gap-4 rounded-2xl border-2 bg-card p-4 text-left shadow-xs transition-all outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50",
        isSelected ? "border-primary bg-sage-surface" : "border-border hover:border-primary/50",
      )}
    >
      {avatar}
      <span className="min-w-0 flex-1">
        <span className="block text-lg font-bold text-foreground">{title}</span>
        <span className="block text-sm text-muted-foreground">{description}</span>
      </span>
      <span
        className={cn(
          "flex size-7 shrink-0 items-center justify-center rounded-full border-2",
          isSelected
            ? "border-primary bg-primary text-primary-foreground"
            : "border-input bg-background",
        )}
      >
        {isSelected && <Check className="size-4" />}
      </span>
    </button>
  );
}

export function TeamMemberStep({
  teamMembers,
  selectedChoice,
  onSelectChoice,
  onBack,
}: TeamMemberStepProps) {
  return (
    <section className="space-y-5">
      <StepHeader
        onBack={onBack}
        title="Com quem você quer agendar?"
        description="Se não tiver preferência, escolha a primeira opção."
      />
      <ul className="space-y-3">
        <li>
          <ChoiceCard
            isSelected={selectedChoice === ANY_TEAM_MEMBER}
            onSelect={() => onSelectChoice(ANY_TEAM_MEMBER)}
            avatar={
              <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-accent text-accent-foreground">
                <Users className="size-6" />
              </span>
            }
            title="Qualquer profissional"
            description="Mostramos todos os horários livres da equipe."
          />
        </li>
        {teamMembers.map((member) => (
          <li key={member.id}>
            <ChoiceCard
              isSelected={selectedChoice === member.id}
              onSelect={() => onSelectChoice(member.id)}
              avatar={
                <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-brand-tile text-base font-bold text-primary-foreground">
                  {getInitials(member.name)}
                </span>
              }
              title={member.name}
              description={`Atende: ${describeWorkingDays(member.workingDays)}`}
            />
          </li>
        ))}
      </ul>
    </section>
  );
}
