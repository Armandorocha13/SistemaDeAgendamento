"use server";

import { z } from "zod";
import type { Prisma } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { after } from "next/server";
import { returnValidationErrors } from "next-safe-action";
import { actionClient } from "@/lib/action-client";
import { withRlsContext } from "@/lib/prisma";
import {
  buildSaoPauloDateTime,
  getTodaySaoPauloDateStr,
  minutesToTime,
  timeToMinutes,
} from "@/lib/schedule-utils";
import { normalizeWhatsapp } from "@/lib/format";
import { computeDepositInCents } from "@/lib/deposit";
import { ANY_TEAM_MEMBER } from "@/lib/constants";
import {
  notifyCanceledBooking,
  notifyNewBooking,
  notifyRescheduledBooking,
} from "@/lib/booking-notifications";
import {
  activePublicProfileWhere,
  loadDayAvailability,
  overlapsExistingBookings,
  pickTeamMemberForSlot,
  type DayAvailability,
} from "@/data/availability";

const dateStrSchema = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
const timeStrSchema = z.string().regex(/^\d{2}:\d{2}$/);
const teamMemberChoiceSchema = z
  .union([z.string().uuid(), z.literal(ANY_TEAM_MEMBER)])
  .optional();

function resolveTeamMember(
  availability: DayAvailability,
  startTimeStr: string,
  requestedMemberId: string | undefined,
): { teamMemberId: string | null; isAvailable: boolean } {
  if (!availability.hasTeam) {
    return { teamMemberId: null, isAvailable: availability.slots.includes(startTimeStr) };
  }
  const membersAtSlot = availability.memberIdsBySlot[startTimeStr] ?? [];
  if (requestedMemberId && requestedMemberId !== ANY_TEAM_MEMBER) {
    return {
      teamMemberId: requestedMemberId,
      isAvailable: membersAtSlot.includes(requestedMemberId),
    };
  }
  const pickedMemberId = pickTeamMemberForSlot(availability, startTimeStr);
  return { teamMemberId: pickedMemberId, isAvailable: pickedMemberId !== null };
}

const availableSlotsSchema = z.object({
  profileId: z.string().uuid(),
  dateStr: dateStrSchema,
  requiredDurationMinutes: z.number().int().min(15).max(480),
  ignoreBookingId: z.string().uuid().optional(),
  teamMemberId: teamMemberChoiceSchema,
});

export const getAvailableTimeSlotsAction = actionClient
  .inputSchema(availableSlotsSchema)
  .action(async ({ parsedInput }) => {
    return withRlsContext({ role: "anon" }, async (tx) => {
      const profile = await tx.profile.findFirst({
        where: activePublicProfileWhere(parsedInput.profileId),
      });

      if (!profile) {
        return { slots: [] as string[], autoBlockEnabled: true };
      }

      const { slots } = await loadDayAvailability(tx, {
        profile,
        dateStr: parsedInput.dateStr,
        requiredDurationMinutes: parsedInput.requiredDurationMinutes,
        ignoreBookingId: parsedInput.ignoreBookingId,
        teamMemberId: parsedInput.teamMemberId,
      });

      return {
        slots,
        autoBlockEnabled: profile.autoBlockEnabled,
      };
    });
  });

const createPublicBookingSchema = z.object({
  profileId: z.string().uuid(),
  serviceIds: z.array(z.string().uuid()).min(1, "Selecione pelo menos um serviço."),
  dateStr: dateStrSchema,
  startTimeStr: timeStrSchema,
  customerName: z.string().min(2, "Informe seu nome completo."),
  customerWhatsapp: z.string().min(10, "Informe seu WhatsApp com DDD."),
  teamMemberId: teamMemberChoiceSchema,
});

export const createPublicBookingAction = actionClient
  .inputSchema(createPublicBookingSchema)
  .action(async ({ parsedInput }) => {
    const normalizedWhatsapp = normalizeWhatsapp(parsedInput.customerWhatsapp);
    if (normalizedWhatsapp.length < 10) {
      returnValidationErrors(createPublicBookingSchema, {
        customerWhatsapp: { _errors: ["Informe um WhatsApp válido com DDD."] },
      });
    }

    const bookingResult = await withRlsContext({ role: "anon" }, async (tx) => {
      const profile = await tx.profile.findFirst({
        where: activePublicProfileWhere(parsedInput.profileId),
      });

      if (!profile) {
        return { error: "Este profissional não está disponível na vitrine no momento." };
      }

      const services = await tx.service.findMany({
        where: {
          id: { in: parsedInput.serviceIds },
          profileId: profile.id,
          isActive: true,
          showInShowcase: true,
        },
      });

      if (services.length !== parsedInput.serviceIds.length) {
        return { error: "Um ou mais serviços selecionados não estão mais disponíveis." };
      }

      const totalDurationMinutes = services.reduce(
        (acc, srv) => acc + srv.durationMinutes,
        0,
      );
      const cleanupMinutes = services.reduce(
        (acc, srv) => acc + srv.cleanupMinutes,
        0,
      );
      const totalPriceInCents = services.reduce(
        (acc, srv) => acc + srv.priceInCents,
        0,
      );
      const requiredDurationForCheck = totalDurationMinutes + cleanupMinutes;

      const availability = await loadDayAvailability(tx, {
        profile,
        dateStr: parsedInput.dateStr,
        requiredDurationMinutes: requiredDurationForCheck,
        teamMemberId: parsedInput.teamMemberId,
      });
      const { teamMemberId, isAvailable } = resolveTeamMember(
        availability,
        parsedInput.startTimeStr,
        parsedInput.teamMemberId,
      );

      if (!isAvailable) {
        return {
          error:
            "Este horário acabou de ficar indisponível. Por favor, escolha outro horário.",
        };
      }

      const candidateStartMin = timeToMinutes(parsedInput.startTimeStr);
      const endTimeStr = minutesToTime(candidateStartMin + totalDurationMinutes);

      const booking = await tx.booking.create({
        data: {
          profileId: profile.id,
          customerName: parsedInput.customerName.trim(),
          customerWhatsapp: normalizedWhatsapp,
          dateStr: parsedInput.dateStr,
          startTimeStr: parsedInput.startTimeStr,
          endTimeStr,
          startTime: buildSaoPauloDateTime(parsedInput.dateStr, parsedInput.startTimeStr),
          endTime: buildSaoPauloDateTime(parsedInput.dateStr, endTimeStr),
          totalDurationMinutes,
          cleanupMinutes,
          totalPriceInCents,
          servicesSummary: services.map((s) => s.name).join(" + "),
          serviceIds: services.map((s) => s.id),
          origin: "plataforma",
          status: "pendente",
          paymentStatus: "pendente",
          isOverbook: overlapsExistingBookings(
            availability.bookings,
            candidateStartMin,
            candidateStartMin + requiredDurationForCheck,
            teamMemberId,
          ),
          depositAmountInCents: computeDepositInCents(
            profile,
            totalPriceInCents,
          ),
          teamMemberId,
        },
        include: { teamMember: { select: { name: true } } },
      });

      return {
        booking,
        studioName: profile.studioName,
        studioWhatsapp: profile.whatsapp,
        studioAddress: [profile.address, profile.neighborhood, profile.city]
          .filter(Boolean)
          .join(", "),
      };
    });

    if ("error" in bookingResult && bookingResult.error) {
      returnValidationErrors(createPublicBookingSchema, {
        _errors: [bookingResult.error],
      });
    }

    revalidatePath(`/espaco/${parsedInput.profileId}`);
    revalidatePath("/painel");
    revalidatePath("/meus-horarios");

    if ("booking" in bookingResult && bookingResult.booking) {
      const createdBooking = bookingResult.booking;
      after(() => notifyNewBooking(createdBooking));
    }

    return bookingResult;
  });

const RESCHEDULABLE_STATUSES = ["pendente", "confirmado"] as const;

async function resolveRescheduleMemberId(
  tx: Prisma.TransactionClient,
  currentMemberId: string | null,
): Promise<string> {
  if (!currentMemberId) return ANY_TEAM_MEMBER;
  const activeMember = await tx.teamMember.findFirst({
    where: { id: currentMemberId, isActive: true },
    select: { id: true },
  });
  return activeMember ? activeMember.id : ANY_TEAM_MEMBER;
}

const rescheduleCustomerSchema = z.object({
  bookingId: z.string().uuid(),
  customerWhatsapp: z.string().min(10),
  dateStr: dateStrSchema,
  startTimeStr: timeStrSchema,
});

export const rescheduleCustomerBookingAction = actionClient
  .inputSchema(rescheduleCustomerSchema)
  .action(async ({ parsedInput }) => {
    const normalizedWhatsapp = normalizeWhatsapp(parsedInput.customerWhatsapp);

    const result = await withRlsContext(
      { role: "anon", customerWhatsapp: normalizedWhatsapp },
      async (tx) => {
        const booking = await tx.booking.findFirst({
          where: {
            id: parsedInput.bookingId,
            customerWhatsapp: normalizedWhatsapp,
            status: { in: [...RESCHEDULABLE_STATUSES] },
            dateStr: { gte: getTodaySaoPauloDateStr() },
          },
        });

        if (!booking) {
          return { error: "Este horário não pode mais ser trocado." };
        }

        const profile = await tx.profile.findFirst({
          where: activePublicProfileWhere(booking.profileId),
        });

        if (!profile) {
          return { error: "Este profissional não está aceitando agendamentos no momento." };
        }

        const requiredDuration = booking.totalDurationMinutes + booking.cleanupMinutes;
        const requestedMemberId = await resolveRescheduleMemberId(
          tx,
          booking.teamMemberId,
        );
        const availability = await loadDayAvailability(tx, {
          profile,
          dateStr: parsedInput.dateStr,
          requiredDurationMinutes: requiredDuration,
          ignoreBookingId: booking.id,
          teamMemberId: requestedMemberId,
        });
        const { teamMemberId, isAvailable } = resolveTeamMember(
          availability,
          parsedInput.startTimeStr,
          requestedMemberId,
        );

        if (!isAvailable) {
          return {
            error: "Este horário acabou de ficar indisponível. Escolha outro, por favor.",
          };
        }

        const startMin = timeToMinutes(parsedInput.startTimeStr);
        const endTimeStr = minutesToTime(startMin + booking.totalDurationMinutes);

        const updated = await tx.booking.update({
          where: { id: booking.id },
          data: {
            dateStr: parsedInput.dateStr,
            startTimeStr: parsedInput.startTimeStr,
            endTimeStr,
            startTime: buildSaoPauloDateTime(parsedInput.dateStr, parsedInput.startTimeStr),
            endTime: buildSaoPauloDateTime(parsedInput.dateStr, endTimeStr),
            status: "pendente",
            isOverbook: overlapsExistingBookings(
              availability.bookings,
              startMin,
              startMin + requiredDuration,
              teamMemberId,
            ),
            teamMemberId,
          },
        });

        return {
          booking: updated,
          previousDateStr: booking.dateStr,
          previousStartTimeStr: booking.startTimeStr,
        };
      },
    );

    if ("error" in result && result.error) {
      returnValidationErrors(rescheduleCustomerSchema, {
        _errors: [result.error],
      });
    }

    revalidatePath("/meus-horarios");
    revalidatePath("/painel");

    if ("booking" in result && result.booking) {
      const rescheduledBooking = result.booking;
      const previous = {
        dateStr: result.previousDateStr,
        startTimeStr: result.previousStartTimeStr,
      };
      after(() => notifyRescheduledBooking(rescheduledBooking, previous));
    }

    return result;
  });

const cancelCustomerSchema = z.object({
  bookingId: z.string().uuid(),
  customerWhatsapp: z.string().min(10),
});

export const cancelCustomerBookingAction = actionClient
  .inputSchema(cancelCustomerSchema)
  .action(async ({ parsedInput }) => {
    const normalizedWhatsapp = normalizeWhatsapp(parsedInput.customerWhatsapp);

    const updated = await withRlsContext(
      { role: "anon", customerWhatsapp: normalizedWhatsapp },
      async (tx) => {
        const booking = await tx.booking.findFirst({
          where: {
            id: parsedInput.bookingId,
            customerWhatsapp: normalizedWhatsapp,
          },
        });

        if (!booking) {
          return null;
        }

        return tx.booking.update({
          where: { id: booking.id },
          data: { status: "cancelado" },
        });
      },
    );

    if (!updated) {
      returnValidationErrors(cancelCustomerSchema, {
        _errors: ["Agendamento não encontrado para este WhatsApp."],
      });
    }

    revalidatePath("/meus-horarios");
    revalidatePath("/painel");

    if (updated) {
      after(() => notifyCanceledBooking(updated));
    }

    return { ok: true };
  });
