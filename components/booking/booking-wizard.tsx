"use client";

import { useEffect, useMemo, useState } from "react";
import { useAction } from "next-safe-action/hooks";
import { toast } from "sonner";
import {
  createPublicBookingAction,
  getAvailableTimeSlotsAction,
} from "@/actions/public-booking";
import { ANY_TEAM_MEMBER } from "@/lib/constants";
import {
  formatCurrency,
  formatDateLong,
  formatDuration,
  formatServiceCount,
  normalizeWhatsapp,
} from "@/lib/format";
import { computeDepositInCents } from "@/lib/deposit";
import { minutesToTime, timeToMinutes } from "@/lib/schedule-utils";
import { BookingActionBar } from "./booking-action-bar";
import { BookingProgress } from "./booking-progress";
import { BookingSuccess } from "./booking-success";
import { ConfirmStep } from "./confirm-step";
import { DateStep } from "./date-step";
import { ProfessionalSummaryCard } from "./professional-summary-card";
import { ServiceStep } from "./service-step";
import { TeamMemberStep } from "./team-member-step";
import { TimeStep } from "./time-step";
import { saveBookingToken } from "@/lib/customer-booking-storage";
import {
  isProfessionalDateUnavailable,
  toLocalDateStr,
  type BookingProfessional,
  type BookingStepKey,
  type ConfirmedBooking,
} from "./booking-types";

const STEP_LABELS: Record<BookingStepKey, string> = {
  service: "Serviço",
  member: "Profissional",
  date: "Data",
  time: "Horário",
  confirm: "Confirmar",
};

export function BookingWizard({
  professional,
}: {
  professional: BookingProfessional;
}) {
  const hasTeam = professional.teamMembers.length > 0;
  const stepKeys = useMemo<BookingStepKey[]>(
    () =>
      hasTeam
        ? ["service", "member", "date", "time", "confirm"]
        : ["service", "date", "time", "confirm"],
    [hasTeam],
  );

  const [step, setStep] = useState<BookingStepKey>("service");
  const [selectedServiceIds, setSelectedServiceIds] = useState<string[]>([]);
  const [teamMemberChoice, setTeamMemberChoice] = useState(ANY_TEAM_MEMBER);
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(undefined);
  const [selectedTime, setSelectedTime] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [customerWhatsapp, setCustomerWhatsapp] = useState("");
  const [confirmedBooking, setConfirmedBooking] =
    useState<ConfirmedBooking | null>(null);

  const stepIndex = stepKeys.indexOf(step);

  const selectedServices = useMemo(
    () =>
      professional.services.filter((service) =>
        selectedServiceIds.includes(service.id),
      ),
    [professional.services, selectedServiceIds],
  );

  const totals = useMemo(
    () =>
      selectedServices.reduce(
        (acc, service) => ({
          priceInCents: acc.priceInCents + service.priceInCents,
          durationMinutes: acc.durationMinutes + service.durationMinutes,
          cleanupMinutes: acc.cleanupMinutes + service.cleanupMinutes,
        }),
        { priceInCents: 0, durationMinutes: 0, cleanupMinutes: 0 },
      ),
    [selectedServices],
  );

  const selectedMemberName =
    professional.teamMembers.find((member) => member.id === teamMemberChoice)
      ?.name ?? null;

  const depositPreviewInCents = computeDepositInCents(
    professional,
    totals.priceInCents,
  );

  const selectedDateStr = selectedDate ? toLocalDateStr(selectedDate) : "";
  const selectedDateLabel = selectedDateStr ? formatDateLong(selectedDateStr) : "";
  const estimatedEndTime =
    selectedTime && totals.durationMinutes
      ? minutesToTime(timeToMinutes(selectedTime) + totals.durationMinutes)
      : "";

  const {
    execute: fetchSlots,
    result: slotsResult,
    isExecuting: isLoadingSlots,
  } = useAction(getAvailableTimeSlotsAction);

  const { execute: createBooking, isExecuting: isCreatingBooking } = useAction(
    createPublicBookingAction,
    {
      onSuccess: ({ data }) => {
        if (!data || !("booking" in data) || !data.booking) return;
        saveBookingToken(data.accessToken);
        setConfirmedBooking({
          bookingId: data.booking.id,
          accessToken: data.accessToken,
          dateStr: data.booking.dateStr,
          startTimeStr: data.booking.startTimeStr,
          endTimeStr: data.booking.endTimeStr,
          servicesSummary: data.booking.servicesSummary,
          totalPriceInCents: data.booking.totalPriceInCents,
          totalDurationMinutes: data.booking.totalDurationMinutes,
          customerName: data.booking.customerName,
          customerWhatsapp: data.booking.customerWhatsapp,
          depositAmountInCents: data.booking.depositAmountInCents,
          teamMemberName: data.booking.teamMember?.name ?? null,
        });
        window.scrollTo({ top: 0, behavior: "smooth" });
      },
      onError: ({ error }) => {
        toast.error(
          error.validationErrors?._errors?.[0] ||
            error.validationErrors?.customerName?._errors?.[0] ||
            error.validationErrors?.customerWhatsapp?._errors?.[0] ||
            error.serverError ||
            "Não foi possível reservar o horário. Tente novamente.",
        );
      },
    },
  );

  useEffect(() => {
    if (step === "time" && selectedDateStr && totals.durationMinutes > 0) {
      fetchSlots({
        profileId: professional.id,
        dateStr: selectedDateStr,
        requiredDurationMinutes: totals.durationMinutes + totals.cleanupMinutes,
        teamMemberId: hasTeam ? teamMemberChoice : undefined,
      });
    }
  }, [
    step,
    selectedDateStr,
    totals.durationMinutes,
    totals.cleanupMinutes,
    professional.id,
    hasTeam,
    teamMemberChoice,
    fetchSlots,
  ]);

  function goToStep(nextStep: BookingStepKey) {
    setStep(nextStep);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function goToNextStep() {
    const next = stepKeys[stepIndex + 1];
    if (next) goToStep(next);
  }

  function goToPreviousStep() {
    const previous = stepKeys[stepIndex - 1];
    if (previous) goToStep(previous);
  }

  function toggleService(serviceId: string) {
    setSelectedServiceIds((prev) =>
      prev.includes(serviceId)
        ? prev.filter((id) => id !== serviceId)
        : [...prev, serviceId],
    );
    setSelectedTime("");
  }

  function selectTeamMember(choice: string) {
    setTeamMemberChoice(choice);
    setSelectedDate(undefined);
    setSelectedTime("");
  }

  function selectDate(date: Date | undefined) {
    setSelectedDate(date);
    setSelectedTime("");
  }

  function handleConfirmBooking(event: React.FormEvent) {
    event.preventDefault();
    if (!selectedDateStr || !selectedTime || selectedServiceIds.length === 0) {
      toast.error("Falta escolher o serviço, o dia ou o horário.");
      return;
    }
    if (customerName.trim().length < 2) {
      toast.error("Digite seu nome.");
      return;
    }
    if (normalizeWhatsapp(customerWhatsapp).length < 10) {
      toast.error("Digite seu WhatsApp completo, com DDD.");
      return;
    }
    createBooking({
      profileId: professional.id,
      serviceIds: selectedServiceIds,
      dateStr: selectedDateStr,
      startTimeStr: selectedTime,
      customerName: customerName.trim(),
      customerWhatsapp,
      teamMemberId: hasTeam ? teamMemberChoice : undefined,
    });
  }

  if (confirmedBooking) {
    return (
      <BookingSuccess professional={professional} booking={confirmedBooking} />
    );
  }

  const servicesSummaryLine = `${formatServiceCount(selectedServices.length)} • ${formatDuration(totals.durationMinutes)} • ${formatCurrency(totals.priceInCents)}`;

  return (
    <div className="mx-auto max-w-3xl space-y-6 pb-36 sm:pb-24">
      <ProfessionalSummaryCard professional={professional} />
      <BookingProgress
        currentStep={stepIndex + 1}
        stepLabels={stepKeys.map((key) => STEP_LABELS[key])}
      />

      {step === "service" && (
        <>
          <ServiceStep
            services={professional.services}
            selectedServiceIds={selectedServiceIds}
            onToggleService={toggleService}
          />
          {selectedServices.length > 0 && (
            <BookingActionBar
              summary={servicesSummaryLine}
              actionLabel={hasTeam ? "Escolher profissional" : "Escolher dia e hora"}
              onAction={goToNextStep}
            />
          )}
        </>
      )}

      {step === "member" && (
        <>
          <TeamMemberStep
            teamMembers={professional.teamMembers}
            selectedChoice={teamMemberChoice}
            onSelectChoice={selectTeamMember}
            onBack={goToPreviousStep}
          />
          <BookingActionBar
            summary={selectedMemberName ?? "Qualquer profissional"}
            actionLabel="Escolher dia e hora"
            onAction={goToNextStep}
          />
        </>
      )}

      {step === "date" && (
        <>
          <DateStep
            selectedDate={selectedDate}
            selectedDateLabel={selectedDateLabel}
            isDateDisabled={(date) =>
              isProfessionalDateUnavailable(professional, date, teamMemberChoice)
            }
            onSelectDate={selectDate}
            onBack={goToPreviousStep}
          />
          {selectedDate && (
            <BookingActionBar
              summary={selectedDateLabel}
              actionLabel="Ver horários"
              onAction={goToNextStep}
            />
          )}
        </>
      )}

      {step === "time" && (
        <>
          <TimeStep
            selectedDateLabel={selectedDateLabel}
            slots={slotsResult.data?.slots ?? []}
            isLoading={isLoadingSlots}
            selectedTime={selectedTime}
            onSelectTime={setSelectedTime}
            onBack={goToPreviousStep}
          />
          {selectedTime && !isLoadingSlots && (
            <BookingActionBar
              summary={`${selectedDateLabel} • ${selectedTime}`}
              actionLabel="Continuar"
              onAction={goToNextStep}
            />
          )}
        </>
      )}

      {step === "confirm" && (
        <ConfirmStep
          summaryRows={[
            { label: "Local", value: professional.studioName },
            ...(hasTeam
              ? [
                  {
                    label: "Profissional",
                    value: selectedMemberName ?? "O primeiro disponível no horário",
                  },
                ]
              : []),
            {
              label: selectedServices.length > 1 ? "Serviços" : "Serviço",
              value: selectedServices.map((service) => service.name).join(" + "),
            },
            { label: "Dia", value: selectedDateLabel },
            {
              label: "Horário",
              value: `Começa às ${selectedTime} • termina por volta das ${estimatedEndTime}`,
            },
            {
              label: "Valor total",
              value: formatCurrency(totals.priceInCents),
              isHighlighted: true,
            },
          ]}
          depositAmountInCents={depositPreviewInCents}
          pixKey={professional.pixKey}
          depositNote={professional.depositNote}
          customerName={customerName}
          customerWhatsapp={customerWhatsapp}
          isSubmitting={isCreatingBooking}
          onCustomerNameChange={setCustomerName}
          onCustomerWhatsappChange={setCustomerWhatsapp}
          onSubmit={handleConfirmBooking}
          onBack={goToPreviousStep}
        />
      )}
    </div>
  );
}
