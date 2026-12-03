"use client";

import { useEffect, useMemo, useState } from "react";
import { useAction } from "next-safe-action/hooks";
import { toast } from "sonner";
import {
  createPublicBookingAction,
  getAvailableTimeSlotsAction,
} from "@/actions/public-booking";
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
import { TimeStep } from "./time-step";
import type {
  BookingProfessional,
  BookingStep,
  ConfirmedBooking,
} from "./booking-types";

function toLocalDateStr(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function BookingWizard({
  professional,
}: {
  professional: BookingProfessional;
}) {
  const [step, setStep] = useState<BookingStep>(1);
  const [selectedServiceIds, setSelectedServiceIds] = useState<string[]>([]);
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(undefined);
  const [selectedTime, setSelectedTime] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [customerWhatsapp, setCustomerWhatsapp] = useState("");
  const [confirmedBooking, setConfirmedBooking] =
    useState<ConfirmedBooking | null>(null);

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
        setConfirmedBooking({
          bookingId: data.booking.id,
          dateStr: data.booking.dateStr,
          startTimeStr: data.booking.startTimeStr,
          endTimeStr: data.booking.endTimeStr,
          servicesSummary: data.booking.servicesSummary,
          totalPriceInCents: data.booking.totalPriceInCents,
          totalDurationMinutes: data.booking.totalDurationMinutes,
          customerName: data.booking.customerName,
          customerWhatsapp: data.booking.customerWhatsapp,
          depositAmountInCents: data.booking.depositAmountInCents,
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
    if (step === 3 && selectedDateStr && totals.durationMinutes > 0) {
      fetchSlots({
        profileId: professional.id,
        dateStr: selectedDateStr,
        requiredDurationMinutes: totals.durationMinutes + totals.cleanupMinutes,
      });
    }
  }, [
    step,
    selectedDateStr,
    totals.durationMinutes,
    totals.cleanupMinutes,
    professional.id,
    fetchSlots,
  ]);

  function goToStep(nextStep: BookingStep) {
    setStep(nextStep);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function toggleService(serviceId: string) {
    setSelectedServiceIds((prev) =>
      prev.includes(serviceId)
        ? prev.filter((id) => id !== serviceId)
        : [...prev, serviceId],
    );
    setSelectedTime("");
  }

  function selectDate(date: Date | undefined) {
    setSelectedDate(date);
    setSelectedTime("");
  }

  function isDateDisabled(date: Date): boolean {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (date < today) return true;
    if (!professional.workingDays.includes(date.getDay())) return true;
    return professional.blockedDates.includes(toLocalDateStr(date));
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
      <BookingProgress currentStep={step} />

      {step === 1 && (
        <>
          <ServiceStep
            services={professional.services}
            selectedServiceIds={selectedServiceIds}
            onToggleService={toggleService}
          />
          {selectedServices.length > 0 && (
            <BookingActionBar
              summary={servicesSummaryLine}
              actionLabel="Escolher dia e hora"
              onAction={() => goToStep(2)}
            />
          )}
        </>
      )}

      {step === 2 && (
        <>
          <DateStep
            selectedDate={selectedDate}
            selectedDateLabel={selectedDateLabel}
            isDateDisabled={isDateDisabled}
            onSelectDate={selectDate}
            onBack={() => goToStep(1)}
          />
          {selectedDate && (
            <BookingActionBar
              summary={selectedDateLabel}
              actionLabel="Ver horários"
              onAction={() => goToStep(3)}
            />
          )}
        </>
      )}

      {step === 3 && (
        <>
          <TimeStep
            selectedDateLabel={selectedDateLabel}
            slots={slotsResult.data?.slots ?? []}
            isLoading={isLoadingSlots}
            selectedTime={selectedTime}
            onSelectTime={setSelectedTime}
            onBack={() => goToStep(2)}
          />
          {selectedTime && !isLoadingSlots && (
            <BookingActionBar
              summary={`${selectedDateLabel} • ${selectedTime}`}
              actionLabel="Continuar"
              onAction={() => goToStep(4)}
            />
          )}
        </>
      )}

      {step === 4 && (
        <ConfirmStep
          summaryRows={[
            { label: "Profissional", value: professional.studioName },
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
          onBack={() => goToStep(3)}
        />
      )}
    </div>
  );
}
