"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";
import { useAction } from "next-safe-action/hooks";
import { toast } from "sonner";
import { upsertTeamMemberAction } from "@/actions/team";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { WEEKDAYS } from "@/lib/constants";
import { cn } from "@/lib/utils";

export interface TeamMemberData {
  id: string;
  name: string;
  isActive: boolean;
  workingDays: number[];
  openTime: string;
  closeTime: string;
  lunchStart: string | null;
  lunchEnd: string | null;
}

interface TeamMemberFormDialogProps {
  member?: TeamMemberData;
  defaults: {
    workingDays: number[];
    openTime: string;
    closeTime: string;
    lunchStart: string | null;
    lunchEnd: string | null;
  };
  trigger: React.ReactNode;
  onSaved: () => void;
}

export function TeamMemberFormDialog({
  member,
  defaults,
  trigger,
  onSaved,
}: TeamMemberFormDialogProps) {
  const initial = member ?? { name: "", ...defaults };
  const [isOpen, setIsOpen] = useState(false);
  const [name, setName] = useState(initial.name);
  const [workingDays, setWorkingDays] = useState<number[]>(initial.workingDays);
  const [openTime, setOpenTime] = useState(initial.openTime);
  const [closeTime, setCloseTime] = useState(initial.closeTime);
  const [lunchStart, setLunchStart] = useState(initial.lunchStart ?? "");
  const [lunchEnd, setLunchEnd] = useState(initial.lunchEnd ?? "");

  const { execute: saveMember, isExecuting: isSaving } = useAction(
    upsertTeamMemberAction,
    {
      onSuccess: () => {
        toast.success(member ? "Profissional atualizado!" : "Profissional adicionado!");
        setIsOpen(false);
        if (!member) {
          setName("");
        }
        onSaved();
      },
      onError: ({ error }) => {
        const errors = error.validationErrors;
        toast.error(
          errors?._errors?.[0] ||
            errors?.name?._errors?.[0] ||
            errors?.closeTime?._errors?.[0] ||
            errors?.lunchEnd?._errors?.[0] ||
            error.serverError ||
            "Não foi possível salvar.",
        );
      },
    },
  );

  function toggleWeekday(day: number) {
    setWorkingDays((prev) =>
      prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day].sort(),
    );
  }

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (workingDays.length === 0) {
      toast.error("Escolha pelo menos um dia de atendimento.");
      return;
    }
    saveMember({
      memberId: member?.id,
      name,
      workingDays,
      openTime,
      closeTime,
      lunchStart,
      lunchEnd,
    });
  }

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent className="max-h-[90vh] overflow-y-auto rounded-2xl">
        <DialogHeader className="text-left">
          <DialogTitle>
            {member ? `Editar ${member.name}` : "Adicionar profissional"}
          </DialogTitle>
          <DialogDescription>
            Os clientes só veem horários dentro dos dias e do expediente desta
            pessoa.
          </DialogDescription>
        </DialogHeader>

        <form id="team-member-form" onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="memberName">Nome que o cliente vai ver</Label>
            <Input
              id="memberName"
              required
              maxLength={60}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ex.: Ana"
            />
          </div>

          <div className="space-y-2">
            <Label>Dias de atendimento</Label>
            <div className="flex flex-wrap gap-2">
              {WEEKDAYS.map((day) => {
                const isActive = workingDays.includes(day.value);
                return (
                  <button
                    key={day.value}
                    type="button"
                    onClick={() => toggleWeekday(day.value)}
                    aria-pressed={isActive}
                    className={cn(
                      "h-10 min-w-12 rounded-xl border px-3 text-sm font-bold transition-all",
                      isActive
                        ? "border-primary bg-primary text-primary-foreground"
                        : "bg-background text-muted-foreground hover:border-primary/50",
                    )}
                  >
                    {day.short}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="memberOpen">Começa às</Label>
              <Input
                id="memberOpen"
                type="time"
                required
                value={openTime}
                onChange={(e) => setOpenTime(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="memberClose">Termina às</Label>
              <Input
                id="memberClose"
                type="time"
                required
                value={closeTime}
                onChange={(e) => setCloseTime(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="memberLunchStart">Almoço (início)</Label>
              <Input
                id="memberLunchStart"
                type="time"
                value={lunchStart}
                onChange={(e) => setLunchStart(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="memberLunchEnd">Almoço (fim)</Label>
              <Input
                id="memberLunchEnd"
                type="time"
                value={lunchEnd}
                onChange={(e) => setLunchEnd(e.target.value)}
              />
            </div>
          </div>
        </form>

        <DialogFooter>
          <Button
            type="submit"
            form="team-member-form"
            disabled={isSaving}
            className="font-bold"
          >
            {isSaving && <Loader2 className="size-4 animate-spin" />}
            <span>{member ? "Salvar alterações" : "Adicionar"}</span>
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
