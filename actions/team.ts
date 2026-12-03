"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { returnValidationErrors } from "next-safe-action";
import { activeProfessionalActionClient } from "@/lib/action-client";
import { withRlsContext } from "@/lib/prisma";
import { timeToMinutes } from "@/lib/schedule-utils";

const timeSchema = z.string().regex(/^\d{2}:\d{2}$/, "Use o formato 00:00.");
const optionalTimeSchema = z
  .string()
  .regex(/^(\d{2}:\d{2})?$/, "Use o formato 00:00.")
  .optional();

const teamMemberSchema = z
  .object({
    memberId: z.string().uuid().optional(),
    name: z.string().trim().min(2, "Informe o nome do profissional.").max(60),
    workingDays: z
      .array(z.number().int().min(0).max(6))
      .min(1, "Escolha pelo menos um dia de atendimento."),
    openTime: timeSchema,
    closeTime: timeSchema,
    lunchStart: optionalTimeSchema,
    lunchEnd: optionalTimeSchema,
  })
  .superRefine((data, ctx) => {
    if (timeToMinutes(data.openTime) >= timeToMinutes(data.closeTime)) {
      ctx.addIssue({
        code: "custom",
        path: ["closeTime"],
        message: "O horário de saída precisa ser depois do de entrada.",
      });
    }
    const hasLunchStart = Boolean(data.lunchStart);
    const hasLunchEnd = Boolean(data.lunchEnd);
    if (hasLunchStart !== hasLunchEnd) {
      ctx.addIssue({
        code: "custom",
        path: ["lunchEnd"],
        message: "Preencha o início e o fim do almoço, ou deixe os dois vazios.",
      });
    }
    if (
      data.lunchStart &&
      data.lunchEnd &&
      timeToMinutes(data.lunchStart) >= timeToMinutes(data.lunchEnd)
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["lunchEnd"],
        message: "O fim do almoço precisa ser depois do início.",
      });
    }
  });

function revalidateTeamPaths(profileId: string) {
  revalidatePath("/painel");
  revalidatePath(`/espaco/${profileId}`);
}

export const upsertTeamMemberAction = activeProfessionalActionClient
  .inputSchema(teamMemberSchema)
  .action(async ({ parsedInput, ctx }) => {
    const data = {
      name: parsedInput.name,
      workingDays: [...new Set(parsedInput.workingDays)].sort(),
      openTime: parsedInput.openTime,
      closeTime: parsedInput.closeTime,
      lunchStart: parsedInput.lunchStart || null,
      lunchEnd: parsedInput.lunchEnd || null,
    };

    const saved = await withRlsContext(
      { userId: ctx.user.id, role: ctx.profile.role },
      async (tx) => {
        if (parsedInput.memberId) {
          const existing = await tx.teamMember.findFirst({
            where: { id: parsedInput.memberId, profileId: ctx.profile.id },
            select: { id: true },
          });
          if (!existing) return null;
          return tx.teamMember.update({ where: { id: existing.id }, data });
        }
        const memberCount = await tx.teamMember.count({
          where: { profileId: ctx.profile.id },
        });
        return tx.teamMember.create({
          data: { ...data, profileId: ctx.profile.id, sortOrder: memberCount },
        });
      },
    );

    if (!saved) {
      returnValidationErrors(teamMemberSchema, {
        _errors: ["Profissional não encontrado."],
      });
    }

    revalidateTeamPaths(ctx.profile.id);
    return { ok: true };
  });

const toggleTeamMemberSchema = z.object({
  memberId: z.string().uuid(),
  isActive: z.boolean(),
});

export const toggleTeamMemberAction = activeProfessionalActionClient
  .inputSchema(toggleTeamMemberSchema)
  .action(async ({ parsedInput, ctx }) => {
    const result = await withRlsContext(
      { userId: ctx.user.id, role: ctx.profile.role },
      async (tx) =>
        tx.teamMember.updateMany({
          where: { id: parsedInput.memberId, profileId: ctx.profile.id },
          data: { isActive: parsedInput.isActive },
        }),
    );

    if (result.count === 0) {
      returnValidationErrors(toggleTeamMemberSchema, {
        _errors: ["Profissional não encontrado."],
      });
    }

    revalidateTeamPaths(ctx.profile.id);
    return { ok: true };
  });

const deleteTeamMemberSchema = z.object({
  memberId: z.string().uuid(),
});

export const deleteTeamMemberAction = activeProfessionalActionClient
  .inputSchema(deleteTeamMemberSchema)
  .action(async ({ parsedInput, ctx }) => {
    const result = await withRlsContext(
      { userId: ctx.user.id, role: ctx.profile.role },
      async (tx) =>
        tx.teamMember.deleteMany({
          where: { id: parsedInput.memberId, profileId: ctx.profile.id },
        }),
    );

    if (result.count === 0) {
      returnValidationErrors(deleteTeamMemberSchema, {
        _errors: ["Profissional não encontrado."],
      });
    }

    revalidateTeamPaths(ctx.profile.id);
    return { ok: true };
  });
