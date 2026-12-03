"use client";

import { useRouter } from "next/navigation";
import { useAction } from "next-safe-action/hooks";
import { Pencil, Plus, Trash2, Users } from "lucide-react";
import { toast } from "sonner";
import { deleteTeamMemberAction, toggleTeamMemberAction } from "@/actions/team";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { WEEKDAYS } from "@/lib/constants";
import { getInitials } from "@/lib/format";
import { cn } from "@/lib/utils";
import {
  TeamMemberFormDialog,
  type TeamMemberData,
} from "./team-member-form-dialog";

interface TeamTabProps {
  teamMembers: TeamMemberData[];
  defaults: {
    workingDays: number[];
    openTime: string;
    closeTime: string;
    lunchStart: string | null;
    lunchEnd: string | null;
  };
}

function describeSchedule(member: TeamMemberData): string {
  const days = WEEKDAYS.filter((day) => member.workingDays.includes(day.value))
    .map((day) => day.short)
    .join(", ");
  const lunch =
    member.lunchStart && member.lunchEnd
      ? ` • almoço ${member.lunchStart}–${member.lunchEnd}`
      : "";
  return `${days} • ${member.openTime} às ${member.closeTime}${lunch}`;
}

export function TeamTab({ teamMembers, defaults }: TeamTabProps) {
  const router = useRouter();
  const refresh = () => router.refresh();

  const { execute: toggleMember, isExecuting: isToggling } = useAction(
    toggleTeamMemberAction,
    {
      onSuccess: refresh,
      onError: () => toast.error("Não foi possível atualizar."),
    },
  );

  const { execute: deleteMember, isExecuting: isDeleting } = useAction(
    deleteTeamMemberAction,
    {
      onSuccess: () => {
        toast.success("Profissional removido.");
        refresh();
      },
      onError: () => toast.error("Não foi possível remover."),
    },
  );

  return (
    <div className="space-y-4">
      <Card className="gap-3 rounded-2xl p-5 shadow-xs">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <h2 className="flex items-center gap-2 text-base font-extrabold text-foreground">
              <Users className="size-5 text-primary" />
              Equipe
            </h2>
            <p className="text-sm text-muted-foreground">
              {teamMembers.length === 0
                ? "Você atende sozinho(a)? Não precisa cadastrar ninguém. Se tem mais gente atendendo, adicione aqui: cada pessoa ganha a própria agenda e o cliente pode escolher com quem marcar."
                : "Cada profissional tem a própria agenda. O cliente escolhe com quem marcar ou pega o primeiro disponível."}
            </p>
          </div>
          <TeamMemberFormDialog
            defaults={defaults}
            onSaved={refresh}
            trigger={
              <Button className="shrink-0 gap-1.5 rounded-xl font-bold">
                <Plus className="size-4" />
                <span>Adicionar profissional</span>
              </Button>
            }
          />
        </div>
      </Card>

      {teamMembers.map((member) => (
        <Card
          key={member.id}
          className={cn(
            "flex-row items-center gap-4 rounded-2xl p-4 shadow-xs",
            !member.isActive && "opacity-60",
          )}
        >
          <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-brand-tile text-base font-bold text-primary-foreground">
            {getInitials(member.name)}
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-base font-bold text-foreground">
              {member.name}
              {!member.isActive && (
                <span className="ml-2 text-xs font-semibold text-muted-foreground">
                  (pausado)
                </span>
              )}
            </p>
            <p className="text-sm text-muted-foreground">{describeSchedule(member)}</p>
          </div>
          <div className="flex shrink-0 flex-wrap items-center justify-end gap-2">
            <label className="flex items-center gap-2 text-xs font-semibold text-muted-foreground">
              <Switch
                checked={member.isActive}
                disabled={isToggling}
                onCheckedChange={(isActive) =>
                  toggleMember({ memberId: member.id, isActive })
                }
                aria-label={`${member.isActive ? "Pausar" : "Ativar"} ${member.name}`}
              />
              <span className="hidden sm:inline">
                {member.isActive ? "Atendendo" : "Pausado"}
              </span>
            </label>
            <TeamMemberFormDialog
              member={member}
              defaults={defaults}
              onSaved={refresh}
              trigger={
                <Button variant="outline" size="icon" aria-label={`Editar ${member.name}`}>
                  <Pencil className="size-4" />
                </Button>
              }
            />
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button
                  variant="outline"
                  size="icon"
                  disabled={isDeleting}
                  aria-label={`Remover ${member.name}`}
                  className="text-coral-text hover:bg-coral-surface"
                >
                  <Trash2 className="size-4" />
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Remover {member.name}?</AlertDialogTitle>
                  <AlertDialogDescription>
                    Os agendamentos dessa pessoa continuam na agenda, mas ficam
                    sem profissional definido. Se ela só vai tirar uns dias,
                    prefira pausar.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Manter</AlertDialogCancel>
                  <AlertDialogAction
                    onClick={() => deleteMember({ memberId: member.id })}
                    className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                  >
                    Remover
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </Card>
      ))}
    </div>
  );
}
