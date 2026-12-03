"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAction } from "next-safe-action/hooks";
import { CalendarClock, CheckCircle2, Loader2, MessageCircle } from "lucide-react";
import { toast } from "sonner";
import {
  getAvailableTimeSlotsAction,
  rescheduleCustomerBookingAction,
} from "@/actions/public-booking";
import { buildWhatsappUrl, formatDateLong } from "@/lib/format";
import { ANY_TEAM_MEMBER } from "@/lib/constants";
import { minutesToTime, timeToMinutes } from "@/lib/schedule-utils";
import { Button } from "@/components/ui/button";
import { BookingActionBar } from "@/components/booking/booking-action-bar";
import { BookingProgress } from "@/components/booking/booking-progress";
import { BookingSummary } from "@/components/booking/booking-summary";
import { DateStep } from "@/components/booking/date-step";
import { ProfessionalSummaryCard } from "@/components/booking/professional-summary-card";
import { StepHeader } from "@/components/booking/step-header";
import { TimeStep } from "@/components/booking/time-step";
import {
  isProfessionalDateUnavailable,
  toLocalDateStr,
  type BookingProfessional,
} from "@/components/booking/booking-types";

const RESCHEDULE_STEP_LABELS = ["Data", "Horário", "Confirmar"];

interface RescheduleBooking {
  id: string;
  dateStr: string;
  startTimeStr: string;
  endTimeStr: string;
  servicesSummary: string;
  totalDurationMinutes: number;
  cleanupMinutes: number;
  customerName: string;
  customerWhatsapp: string;
  teamMemberId: string | null;
  teamMember: { name: string } | null;
}

interface RescheduleWizardProps {
  booking: RescheduleBooking;
  professional: BookingProfessional;
  myBookingsHref: string;
}

function formatSlot(dateStr: string, startTimeStr: string, endTimeStr: string) {
  return `${formatDateLong(dateStr)}, ${startTimeStr} às ${endTimeStr}`;
}

export function RescheduleWizard({
  booking,
  professional,
  myBookingsHref,
}: RescheduleWizardProps) {
  const router = useRouter();
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(undefined);
  const [selectedTime, setSelectedTime] = useState("");
  const [isDone, setIsDone] = useState(false);
  const teamMemberChoice =
    booking.teamMemberId &&
    professional.teamMembers.some((member) => member.id === booking.teamMemberId)
      ? booking.teamMemberId
      : ANY_TEAM_MEMBER;
  const hasTeam = professional.teamMembers.length > 0;

  const selectedDateStr = selectedDate ? toLocalDateStr(selectedDate) : "";
  const selectedDateLabel = selectedDateStr ? formatDateLong(selectedDateStr) : "";
  const newEndTime = selectedTime
    ? minutesToTime(timeToMinutes(selectedTime) + booking.totalDurationMinutes)
    : "";
  const currentSlotLabel = formatSlot(
    booking.dateStr,
    booking.startTimeStr,
    booking.endTimeStr,
  );
  const newSlotLabel = selectedTime
    ? formatSlot(selectedDateStr, selectedTime, newEndTime)
    : "";

  const {
    execute: fetchSlots,
    result: slotsResult,
    isExecuting: isLoadingSlots,
  } = useAction(getAvailableTimeSlotsAction);

  const { execute: reschedule, isExecuting: isRescheduling } = useAction(
    rescheduleCustomerBookingAction,
    {
      onSuccess: () => {
        setIsDone(true);
        window.scrollTo({ top: 0, behavior: "smooth" });
        router.refresh();
      },
      onError: ({ error }) => {
        toast.error(
          error.validationErrors?._errors?.[0] ||
            error.serverError ||
            "Não foi possível trocar o horário. Tente novamente.",
        );
      },
    },
  );

  useEffect(() => {
    if (step === 2 && selectedDateStr) {
      fetchSlots({
        profileId: professional.id,
        dateStr: selectedDateStr,
        requiredDurationMinutes: booking.totalDurationMinutes + booking.cleanupMinutes,
        ignoreBookingId: booking.id,
        teamMemberId: hasTeam ? teamMemberChoice : undefined,
      });
    }
  }, [
    hasTeam,
    teamMemberChoice,
    step,
    selectedDateStr,
    professional.id,
    booking.id,
    booking.totalDurationMinutes,
    booking.cleanupMinutes,
    fetchSlots,
  ]);

  function goToStep(nextStep: 1 | 2 | 3) {
    setStep(nextStep);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  if (isDone) {
    const notifyMessage = [
      `Olá, ${professional.studioName}! Aqui é ${booking.customerName}.`,
      "Troquei meu horário pelo Hora Certa:",
      "",
      `*Antes:* ${currentSlotLabel}`,
      `*Agora:* ${newSlotLabel}`,
      `*Serviço:* ${booking.servicesSummary}`,
    ].join("\n");

    return (
      <div className="mx-auto max-w-xl space-y-5 pt-4 text-center">
        <div className="mx-auto flex size-20 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-md">
          <CheckCircle2 className="size-11" />
        </div>
        <p className="mx-auto inline-flex rounded-full bg-sage-surface px-5 py-2 text-xl font-extrabold text-sage-text">
          Horário trocado!
        </p>
        <BookingSummary
          rows={[
            { label: "Profissional", value: professional.studioName },
            { label: "Serviço", value: booking.servicesSummary },
            { label: "Novo horário", value: newSlotLabel, isHighlighted: true },
          ]}
        />
        <p className="text-base text-muted-foreground">
          O profissional vai confirmar o novo horário. Avise agora para ele
          ficar sabendo:
        </p>
        <Button asChild size="lg" className="h-14 w-full rounded-xl text-base font-bold">
          <a
            href={buildWhatsappUrl(professional.whatsapp, notifyMessage)}
            target="_blank"
            rel="noopener noreferrer"
          >
            <MessageCircle className="size-5" />
            <span>Avisar o profissional no WhatsApp</span>
          </a>
        </Button>
        <Button asChild variant="ghost" className="h-11 w-full text-base">
          <Link href={myBookingsHref}>Voltar para Meus horários</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6 pb-36 sm:pb-24">
      <ProfessionalSummaryCard professional={professional} />

      <div className="flex items-start gap-3 rounded-2xl border bg-card p-4">
        <CalendarClock className="mt-0.5 size-5 shrink-0 text-primary" />
        <div>
          <p className="text-sm text-muted-foreground">Seu horário atual</p>
          <p className="text-base font-bold text-foreground">{currentSlotLabel}</p>
          <p className="text-sm text-muted-foreground">
            {booking.servicesSummary}
            {booking.teamMember ? ` • com ${booking.teamMember.name}` : ""}
          </p>
        </div>
      </div>

      <BookingProgress currentStep={step} stepLabels={RESCHEDULE_STEP_LABELS} />

      {step === 1 && (
        <>
          <DateStep
            selectedDate={selectedDate}
            selectedDateLabel={selectedDateLabel}
            isDateDisabled={(date) =>
              isProfessionalDateUnavailable(professional, date, teamMemberChoice)
            }
            onSelectDate={(date) => {
              setSelectedDate(date);
              setSelectedTime("");
            }}
            onBack={() => router.push(myBookingsHref)}
          />
          {selectedDate && (
            <BookingActionBar
              summary={selectedDateLabel}
              actionLabel="Ver horários"
              onAction={() => goToStep(2)}
            />
          )}
        </>
      )}

      {step === 2 && (
        <>
          <TimeStep
            selectedDateLabel={selectedDateLabel}
            slots={slotsResult.data?.slots ?? []}
            isLoading={isLoadingSlots}
            selectedTime={selectedTime}
            onSelectTime={setSelectedTime}
            onBack={() => goToStep(1)}
          />
          {selectedTime && !isLoadingSlots && (
            <BookingActionBar
              summary={`${selectedDateLabel} • ${selectedTime}`}
              actionLabel="Continuar"
              onAction={() => goToStep(3)}
            />
          )}
        </>
      )}

      {step === 3 && (
        <section className="space-y-6">
          <StepHeader
            onBack={() => goToStep(2)}
            title="Confirme a troca"
            description="Veja se o novo horário está certo."
          />
          <BookingSummary
            rows={[
              { label: "Serviço", value: booking.servicesSummary },
              { label: "Horário atual", value: currentSlotLabel },
              { label: "Novo horário", value: newSlotLabel, isHighlighted: true },
            ]}
          />
          <Button
            size="lg"
            disabled={isRescheduling}
            onClick={() =>
              reschedule({
                bookingId: booking.id,
                customerWhatsapp: booking.customerWhatsapp,
                dateStr: selectedDateStr,
                startTimeStr: selectedTime,
              })
            }
            className="h-14 w-full rounded-xl text-lg font-bold"
          >
            {isRescheduling ? (
              <>
                <Loader2 className="size-5 animate-spin" />
                <span>Trocando...</span>
              </>
            ) : (
              <span>Confirmar troca</span>
            )}
          </Button>
        </section>
      )}
    </div>
  );
}
