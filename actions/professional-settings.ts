"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { activeProfessionalActionClient } from "@/lib/action-client";
import { withRlsContext } from "@/lib/prisma";
import { businessFieldSchema } from "@/lib/schemas";
import { DEPOSIT_PERCENT_LIMITS } from "@/lib/deposit";
import { normalizeWhatsapp } from "@/lib/format";
import { normalizePixKey, PIX_KEY_TYPES } from "@/lib/pix";

const serviceSchema = z.object({
  serviceId: z.string().uuid().optional(),
  name: z.string().min(2, "Informe o nome do serviço."),
  description: z.string().optional(),
  priceInCents: z.number().int().min(100, "Informe o valor do serviço."),
  durationMinutes: z.number().int().min(10).max(480),
  cleanupMinutes: z.number().int().min(0).max(120),
  isActive: z.boolean(),
  showInShowcase: z.boolean(),
});

export const upsertServiceAction = activeProfessionalActionClient
  .inputSchema(serviceSchema)
  .action(async ({ parsedInput, ctx }) => {
    await withRlsContext(
      { userId: ctx.user.id, role: ctx.profile.role },
      async (tx) => {
        if (parsedInput.serviceId) {
          await tx.service.updateMany({
            where: {
              id: parsedInput.serviceId,
              profileId: ctx.profile.id,
            },
            data: {
              name: parsedInput.name.trim(),
              description: parsedInput.description?.trim() || null,
              priceInCents: parsedInput.priceInCents,
              durationMinutes: parsedInput.durationMinutes,
              cleanupMinutes: parsedInput.cleanupMinutes,
              isActive: parsedInput.isActive,
              showInShowcase: parsedInput.showInShowcase,
            },
          });
        } else {
          await tx.service.create({
            data: {
              profileId: ctx.profile.id,
              name: parsedInput.name.trim(),
              description: parsedInput.description?.trim() || null,
              priceInCents: parsedInput.priceInCents,
              durationMinutes: parsedInput.durationMinutes,
              cleanupMinutes: parsedInput.cleanupMinutes,
              isActive: parsedInput.isActive,
              showInShowcase: parsedInput.showInShowcase,
            },
          });
        }
      },
    );

    revalidatePath("/painel");
    revalidatePath("/");
    revalidatePath(`/espaco/${ctx.profile.id}`);

    return { ok: true };
  });

const toggleServiceFlagSchema = z.object({
  serviceId: z.string().uuid(),
  field: z.enum(["isActive", "showInShowcase"]),
  value: z.boolean(),
});

export const toggleServiceFlagAction = activeProfessionalActionClient
  .inputSchema(toggleServiceFlagSchema)
  .action(async ({ parsedInput, ctx }) => {
    await withRlsContext(
      { userId: ctx.user.id, role: ctx.profile.role },
      async (tx) => {
        await tx.service.updateMany({
          where: {
            id: parsedInput.serviceId,
            profileId: ctx.profile.id,
          },
          data: {
            [parsedInput.field]: parsedInput.value,
          },
        });
      },
    );

    revalidatePath("/painel");
    revalidatePath("/");
    revalidatePath(`/espaco/${ctx.profile.id}`);

    return { ok: true };
  });

const deleteServiceSchema = z.object({
  serviceId: z.string().uuid(),
});

export const deleteServiceAction = activeProfessionalActionClient
  .inputSchema(deleteServiceSchema)
  .action(async ({ parsedInput, ctx }) => {
    await withRlsContext(
      { userId: ctx.user.id, role: ctx.profile.role },
      async (tx) => {
        await tx.service.deleteMany({
          where: {
            id: parsedInput.serviceId,
            profileId: ctx.profile.id,
          },
        });
      },
    );

    revalidatePath("/painel");
    revalidatePath("/");
    revalidatePath(`/espaco/${ctx.profile.id}`);

    return { ok: true };
  });

const profileSettingsSchema = z.object({
  fullName: z.string().min(2),
  studioName: z.string().min(2),
  category: businessFieldSchema,
  bio: z.string().max(400),
  avatarUrl: z.string().optional(),
  whatsapp: z.string().min(10),
  address: z.string().optional(),
  neighborhood: z.string().min(2),
  city: z.string().min(2),
  pixKey: z.string().optional(),
  pixKeyType: z.enum(PIX_KEY_TYPES).nullable().optional(),
  pixHolderName: z.string().max(60).optional(),
  vitrineAtiva: z.boolean(),
  autoBlockEnabled: z.boolean(),
  workingDays: z.array(z.number().int().min(0).max(6)).min(1),
  openTime: z.string().regex(/^\d{2}:\d{2}$/),
  closeTime: z.string().regex(/^\d{2}:\d{2}$/),
  lunchStart: z.string().optional(),
  lunchEnd: z.string().optional(),
  slotIntervalMinutes: z.number().int().min(15).max(60),
  depositEnabled: z.boolean(),
  depositType: z.enum(["percentual", "valor_fixo"]),
  depositValue: z.number().int().min(0),
  depositNote: z.string().max(300).optional(),
})
  .superRefine((data, ctx) => {
    const rawPix = data.pixKey?.trim() ?? "";

    if (rawPix) {
      const pixValidation = normalizePixKey(rawPix, data.pixKeyType);
      if (!pixValidation.ok) {
        ctx.addIssue({
          code: "custom",
          path: ["pixKey"],
          message: pixValidation.error,
        });
      }
    }

    if (!data.depositEnabled) return;
    if (!rawPix) {
      ctx.addIssue({
        code: "custom",
        path: ["pixKey"],
        message: "Cadastre sua chave Pix para poder pedir sinal.",
      });
    }
    const isPercent = data.depositType === "percentual";
    const isValid = isPercent
      ? data.depositValue >= DEPOSIT_PERCENT_LIMITS.min &&
        data.depositValue <= DEPOSIT_PERCENT_LIMITS.max
      : data.depositValue >= 100;
    if (!isValid) {
      ctx.addIssue({
        code: "custom",
        path: ["depositValue"],
        message: isPercent
          ? "A porcentagem do sinal deve ser entre 1% e 100%."
          : "O valor do sinal deve ser de pelo menos R$ 1,00.",
      });
    }
  });

export const updateProfileSettingsAction = activeProfessionalActionClient
  .inputSchema(profileSettingsSchema)
  .action(async ({ parsedInput, ctx }) => {
    const normalizedWhatsapp = normalizeWhatsapp(parsedInput.whatsapp);
    const rawPix = parsedInput.pixKey?.trim() || "";
    const validatedPix = rawPix
      ? normalizePixKey(rawPix, parsedInput.pixKeyType)
      : null;

    await withRlsContext(
      { userId: ctx.user.id, role: ctx.profile.role },
      async (tx) => {
        await tx.profile.update({
          where: { id: ctx.profile.id },
          data: {
            fullName: parsedInput.fullName.trim(),
            studioName: parsedInput.studioName.trim(),
            category: parsedInput.category,
            bio: parsedInput.bio.trim(),
            avatarUrl: parsedInput.avatarUrl?.trim() || null,
            whatsapp: normalizedWhatsapp,
            address: parsedInput.address?.trim() || "",
            neighborhood: parsedInput.neighborhood.trim(),
            city: parsedInput.city.trim(),
            pixKey:
              validatedPix && validatedPix.ok
                ? validatedPix.normalizedKey
                : null,
            pixKeyType:
              validatedPix && validatedPix.ok ? validatedPix.keyType : null,
            pixHolderName: parsedInput.pixHolderName?.trim() || null,
            vitrineAtiva: parsedInput.vitrineAtiva,
            autoBlockEnabled: parsedInput.autoBlockEnabled,
            workingDays: parsedInput.workingDays,
            openTime: parsedInput.openTime,
            closeTime: parsedInput.closeTime,
            lunchStart: parsedInput.lunchStart?.trim() || null,
            lunchEnd: parsedInput.lunchEnd?.trim() || null,
            slotIntervalMinutes: parsedInput.slotIntervalMinutes,
            depositEnabled: parsedInput.depositEnabled,
            depositType: parsedInput.depositType,
            depositValue: parsedInput.depositValue,
            depositNote: parsedInput.depositNote?.trim() || null,
          },
        });
      },
    );

    revalidatePath("/painel");
    revalidatePath("/");
    revalidatePath(`/espaco/${ctx.profile.id}`);

    return { ok: true };
  });
