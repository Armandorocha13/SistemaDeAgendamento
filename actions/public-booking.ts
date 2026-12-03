"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { returnValidationErrors } from "next-safe-action";
import { actionClient } from "@/lib/action-client";
import { withRlsContext } from "@/lib/prisma";
import {
  buildSaoPauloDateTime,
  computeAvailableTimeSlots,
  minutesToTime,
  timeToMinutes,
} from "@/lib/schedule-utils";
import { normalizeWhatsapp } from "@/lib/format";
import { computeDepositInCents } from "@/lib/deposit";

const availableSlotsSchema = z.object({
  profileId: z.string().uuid(),
  dateStr: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  requiredDurationMinutes: z.number().int().min(15).max(480),
});

export const getAvailableTimeSlotsAction = actionClient
  .inputSchema(availableSlotsSchema)
  .action(async ({ parsedInput }) => {
    const now = new Date();

    return withRlsContext({ role: "anon" }, async (tx) => {
      const profile = await tx.profile.findFirst({
        where: {
          id: parsedInput.profileId,
          role: "profissional",
          vitrineAtiva: true,
          statusAssinatura: { in: ["teste", "ativo"] },
          expiraEm: { gt: now },
        },
      });

      if (!profile) {
        return { slots: [] as string[], autoBlockEnabled: true };
      }

      const [bookings, blockedSlots] = await Promise.all([
        tx.booking.findMany({
          where: {
            profileId: profile.id,
            dateStr: parsedInput.dateStr,
            status: { not: "cancelado" },
          },
          select: {
            id: true,
            startTimeStr: true,
            endTimeStr: true,
            totalDurationMinutes: true,
            cleanupMinutes: true,
            status: true,
          },
        }),
        tx.blockedSlot.findMany({
          where: {
            profileId: profile.id,
            dateStr: parsedInput.dateStr,
          },
          select: {
            id: true,
            isFullDay: true,
            startTimeStr: true,
            endTimeStr: true,
            reason: true,
          },
        }),
      ]);

      const slots = computeAvailableTimeSlots({
        dateStr: parsedInput.dateStr,
        requiredDurationMinutes: parsedInput.requiredDurationMinutes,
        config: {
          workingDays: profile.workingDays,
          openTime: profile.openTime,
          closeTime: profile.closeTime,
          lunchStart: profile.lunchStart,
          lunchEnd: profile.lunchEnd,
          slotIntervalMinutes: profile.slotIntervalMinutes,
          autoBlockEnabled: profile.autoBlockEnabled,
        },
        bookings,
        blockedSlots,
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
  dateStr: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  startTimeStr: z.string().regex(/^\d{2}:\d{2}$/),
  customerName: z.string().min(2, "Informe seu nome completo."),
  customerWhatsapp: z.string().min(10, "Informe seu WhatsApp com DDD."),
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

    const now = new Date();

    const bookingResult = await withRlsContext({ role: "anon" }, async (tx) => {
      const profile = await tx.profile.findFirst({
        where: {
          id: parsedInput.profileId,
          role: "profissional",
          vitrineAtiva: true,
          statusAssinatura: { in: ["teste", "ativo"] },
          expiraEm: { gt: now },
        },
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

      const [bookings, blockedSlots] = await Promise.all([
        tx.booking.findMany({
          where: {
            profileId: profile.id,
            dateStr: parsedInput.dateStr,
            status: { not: "cancelado" },
          },
          select: {
            id: true,
            startTimeStr: true,
            endTimeStr: true,
            totalDurationMinutes: true,
            cleanupMinutes: true,
            status: true,
          },
        }),
        tx.blockedSlot.findMany({
          where: {
            profileId: profile.id,
            dateStr: parsedInput.dateStr,
          },
          select: {
            id: true,
            isFullDay: true,
            startTimeStr: true,
            endTimeStr: true,
            reason: true,
          },
        }),
      ]);

      const availableSlots = computeAvailableTimeSlots({
        dateStr: parsedInput.dateStr,
        requiredDurationMinutes: requiredDurationForCheck,
        config: {
          workingDays: profile.workingDays,
          openTime: profile.openTime,
          closeTime: profile.closeTime,
          lunchStart: profile.lunchStart,
          lunchEnd: profile.lunchEnd,
          slotIntervalMinutes: profile.slotIntervalMinutes,
          autoBlockEnabled: profile.autoBlockEnabled,
        },
        bookings,
        blockedSlots,
      });

      if (!availableSlots.includes(parsedInput.startTimeStr)) {
        return {
          error:
            "Este horário acabou de ficar indisponível. Por favor, escolha outro horário.",
        };
      }

      const candidateStartMin = timeToMinutes(parsedInput.startTimeStr);
      const candidateEndMin = candidateStartMin + totalDurationMinutes;
      const endTimeStr = minutesToTime(candidateEndMin);

      const candidateBlockEndMin = candidateStartMin + requiredDurationForCheck;
      const overlapsExisting = bookings.some((b) => {
        const bStart = timeToMinutes(b.startTimeStr);
        const bEnd = bStart + b.totalDurationMinutes + (b.cleanupMinutes || 0);
        return candidateStartMin < bEnd && candidateBlockEndMin > bStart;
      });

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
          isOverbook: overlapsExisting,
          depositAmountInCents: computeDepositInCents(
            profile,
            totalPriceInCents,
          ),
        },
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

    return bookingResult;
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

    return { ok: true };
  });
