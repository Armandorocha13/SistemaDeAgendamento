"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { returnValidationErrors } from "next-safe-action";
import { activeProfessionalActionClient } from "@/lib/action-client";
import { withRlsContext } from "@/lib/prisma";
import {
  buildSaoPauloDateTime,
  minutesToTime,
  timeToMinutes,
} from "@/lib/schedule-utils";
import { normalizeWhatsapp } from "@/lib/format";

const manualBookingSchema = z.object({
  dateStr: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  startTimeStr: z.string().regex(/^\d{2}:\d{2}$/),
  customerName: z.string().min(2, "Informe o nome do cliente."),
  customerWhatsapp: z.string().min(10, "Informe o WhatsApp do cliente."),
  serviceIds: z.array(z.string().uuid()).min(1, "Selecione pelo menos um serviço."),
  notes: z.string().optional(),
  confirmOverbook: z.boolean().optional(),
  teamMemberId: z.string().uuid().optional(),
});

export const createManualBookingAction = activeProfessionalActionClient
  .inputSchema(manualBookingSchema)
  .action(async ({ parsedInput, ctx }) => {
    const normalizedWhatsapp = normalizeWhatsapp(parsedInput.customerWhatsapp);
    if (normalizedWhatsapp.length < 10) {
      returnValidationErrors(manualBookingSchema, {
        customerWhatsapp: { _errors: ["Informe um WhatsApp válido com DDD."] },
      });
    }

    const result = await withRlsContext(
      { userId: ctx.user.id, role: ctx.profile.role },
      async (tx) => {
        const services = await tx.service.findMany({
          where: {
            id: { in: parsedInput.serviceIds },
            profileId: ctx.profile.id,
          },
        });

        if (services.length === 0) {
          return { error: "Selecione pelo menos um serviço válido." };
        }

        const teamMember = parsedInput.teamMemberId
          ? await tx.teamMember.findFirst({
              where: { id: parsedInput.teamMemberId, profileId: ctx.profile.id },
              select: { id: true },
            })
          : null;

        if (parsedInput.teamMemberId && !teamMember) {
          return { error: "Profissional da equipe não encontrado." };
        }
        const teamMemberId = teamMember?.id ?? null;

        const totalDurationMinutes = services.reduce(
          (acc, s) => acc + s.durationMinutes,
          0,
        );
        const cleanupMinutes = services.reduce(
          (acc, s) => acc + s.cleanupMinutes,
          0,
        );
        const totalPriceInCents = services.reduce(
          (acc, s) => acc + s.priceInCents,
          0,
        );

        const candidateStartMin = timeToMinutes(parsedInput.startTimeStr);
        const candidateEndMin = candidateStartMin + totalDurationMinutes;
        const endTimeStr = minutesToTime(candidateEndMin);

        const existingSameDay = await tx.booking.findMany({
          where: {
            profileId: ctx.profile.id,
            dateStr: parsedInput.dateStr,
            status: { not: "cancelado" },
          },
          select: {
            id: true,
            startTimeStr: true,
            totalDurationMinutes: true,
            teamMemberId: true,
          },
        });

        const overlaps = existingSameDay
          .filter(
            (b) =>
              teamMemberId === null ||
              b.teamMemberId === null ||
              b.teamMemberId === teamMemberId,
          )
          .some((b) => {
            const bStart = timeToMinutes(b.startTimeStr);
            const bEnd = bStart + b.totalDurationMinutes;
            return candidateStartMin < bEnd && candidateEndMin > bStart;
          });

        if (overlaps && !parsedInput.confirmOverbook) {
          return { needsConfirmation: true };
        }

        const booking = await tx.booking.create({
          data: {
            profileId: ctx.profile.id,
            customerName: parsedInput.customerName.trim(),
            customerWhatsapp: normalizedWhatsapp,
            dateStr: parsedInput.dateStr,
            startTimeStr: parsedInput.startTimeStr,
            endTimeStr,
            startTime: buildSaoPauloDateTime(
              parsedInput.dateStr,
              parsedInput.startTimeStr,
            ),
            endTime: buildSaoPauloDateTime(parsedInput.dateStr, endTimeStr),
            totalDurationMinutes,
            cleanupMinutes,
            totalPriceInCents,
            servicesSummary: services.map((s) => s.name).join(" + "),
            serviceIds: services.map((s) => s.id),
            origin: "manual",
            status: "confirmado",
            paymentStatus: "pendente",
            isOverbook: overlaps,
            notes: parsedInput.notes?.trim() || null,
            teamMemberId,
          },
        });

        return { booking };
      },
    );

    if ("error" in result && result.error) {
      returnValidationErrors(manualBookingSchema, { _errors: [result.error] });
    }

    if ("needsConfirmation" in result && result.needsConfirmation) {
      returnValidationErrors(manualBookingSchema, {
        _errors: [
          "Já existe um atendimento neste horário. Confirme a opção de encaixe para continuar.",
        ],
      });
    }

    revalidatePath("/painel");
    revalidatePath(`/espaco/${ctx.profile.id}`);

    return result;
  });

const updateStatusSchema = z.object({
  bookingId: z.string().uuid(),
  status: z.enum(["pendente", "confirmado", "concluido", "cancelado"]),
  paymentMethod: z.enum(["pix", "dinheiro", "cartao"]).optional(),
});

export const updateBookingStatusAction = activeProfessionalActionClient
  .inputSchema(updateStatusSchema)
  .action(async ({ parsedInput, ctx }) => {
    await withRlsContext(
      { userId: ctx.user.id, role: ctx.profile.role },
      async (tx) => {
        const booking = await tx.booking.findFirst({
          where: {
            id: parsedInput.bookingId,
            profileId: ctx.profile.id,
          },
        });

        if (!booking) {
          throw new Error("Agendamento não encontrado.");
        }

        await tx.booking.update({
          where: { id: booking.id },
          data: {
            status: parsedInput.status,
            ...(parsedInput.status === "concluido" && parsedInput.paymentMethod
              ? {
                  paymentStatus: "pago",
                  paymentMethod: parsedInput.paymentMethod,
                }
              : {}),
            ...(parsedInput.status === "cancelado"
              ? {
                  paymentStatus: "pendente",
                  paymentMethod: null,
                  canceledAt: booking.canceledAt ?? new Date(),
                }
              : {}),
          },
        });
      },
    );

    revalidatePath("/painel");
    revalidatePath(`/espaco/${ctx.profile.id}`);
    revalidatePath("/meus-horarios");

    return { ok: true };
  });

const toggleDepositPaidSchema = z.object({
  bookingId: z.string().uuid(),
  depositPaid: z.boolean(),
});

export const toggleBookingDepositPaidAction = activeProfessionalActionClient
  .inputSchema(toggleDepositPaidSchema)
  .action(async ({ parsedInput, ctx }) => {
    await withRlsContext(
      { userId: ctx.user.id, role: ctx.profile.role },
      async (tx) => {
        const booking = await tx.booking.findFirst({
          where: {
            id: parsedInput.bookingId,
            profileId: ctx.profile.id,
          },
          select: { id: true },
        });

        if (!booking) {
          throw new Error("Agendamento não encontrado.");
        }

        await tx.booking.update({
          where: { id: booking.id },
          data: { depositPaid: parsedInput.depositPaid },
        });
      },
    );

    revalidatePath("/painel");
    revalidatePath("/meus-horarios");

    return { ok: true };
  });

const toggleBlockSchema = z.object({
  dateStr: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  isFullDay: z.boolean().default(false),
  startTimeStr: z.string().regex(/^\d{2}:\d{2}$/).optional(),
  endTimeStr: z.string().regex(/^\d{2}:\d{2}$/).optional(),
  reason: z.string().optional(),
  blockIdToRemove: z.string().uuid().optional(),
});

export const toggleManualBlockAction = activeProfessionalActionClient
  .inputSchema(toggleBlockSchema)
  .action(async ({ parsedInput, ctx }) => {
    await withRlsContext(
      { userId: ctx.user.id, role: ctx.profile.role },
      async (tx) => {
        if (parsedInput.blockIdToRemove) {
          await tx.blockedSlot.deleteMany({
            where: {
              id: parsedInput.blockIdToRemove,
              profileId: ctx.profile.id,
            },
          });
          return;
        }

        if (!parsedInput.isFullDay && (!parsedInput.startTimeStr || !parsedInput.endTimeStr)) {
          throw new Error("Informe o horário de início e fim do bloqueio.");
        }

        await tx.blockedSlot.create({
          data: {
            profileId: ctx.profile.id,
            dateStr: parsedInput.dateStr,
            isFullDay: parsedInput.isFullDay,
            startTimeStr: parsedInput.isFullDay ? null : parsedInput.startTimeStr,
            endTimeStr: parsedInput.isFullDay ? null : parsedInput.endTimeStr,
            reason: parsedInput.reason?.trim() || "Bloqueio manual",
          },
        });
      },
    );

    revalidatePath("/painel");
    revalidatePath(`/espaco/${ctx.profile.id}`);

    return { ok: true };
  });

const customerNoteSchema = z.object({
  customerWhatsapp: z.string().min(8),
  customerName: z.string().optional(),
  technicalNotes: z.string(),
});

export const saveCustomerNoteAction = activeProfessionalActionClient
  .inputSchema(customerNoteSchema)
  .action(async ({ parsedInput, ctx }) => {
    const normalizedWhatsapp = normalizeWhatsapp(parsedInput.customerWhatsapp);

    await withRlsContext(
      { userId: ctx.user.id, role: ctx.profile.role },
      async (tx) => {
        await tx.customerNote.upsert({
          where: {
            profileId_customerWhatsapp: {
              profileId: ctx.profile.id,
              customerWhatsapp: normalizedWhatsapp,
            },
          },
          update: {
            customerName: parsedInput.customerName?.trim() || undefined,
            technicalNotes: parsedInput.technicalNotes.trim(),
          },
          create: {
            profileId: ctx.profile.id,
            customerWhatsapp: normalizedWhatsapp,
            customerName: parsedInput.customerName?.trim() || null,
            technicalNotes: parsedInput.technicalNotes.trim(),
          },
        });
      },
    );

    revalidatePath("/painel");

    return { ok: true };
  });
