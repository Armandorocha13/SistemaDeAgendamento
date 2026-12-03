"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { adminActionClient } from "@/lib/action-client";
import { withRlsContext } from "@/lib/prisma";
import { normalizeWhatsapp } from "@/lib/format";

const subscriptionActionSchema = z.object({
  targetProfileId: z.string().uuid(),
  operation: z.enum(["renew_30", "extend_trial_7", "suspend"]),
  paidAmountInCents: z.number().int().min(0).optional(),
  paymentNote: z.string().max(200).optional(),
});

export const manageSubscriptionAction = adminActionClient
  .inputSchema(subscriptionActionSchema)
  .action(async ({ parsedInput, ctx }) => {
    await withRlsContext(
      { userId: ctx.user.id, role: "admin" },
      async (tx) => {
        const target = await tx.profile.findUnique({
          where: { id: parsedInput.targetProfileId },
        });

        if (!target) {
          throw new Error("Profissional não encontrado.");
        }

        const nowMs = Date.now();
        const baseMs = Math.max(nowMs, target.expiraEm.getTime());

        if (parsedInput.operation === "renew_30") {
          const validUntil = new Date(baseMs + 30 * 24 * 60 * 60 * 1000);
          await tx.profile.update({
            where: { id: target.id },
            data: {
              statusAssinatura: "ativo",
              expiraEm: validUntil,
            },
          });
          if (parsedInput.paidAmountInCents !== undefined) {
            await tx.subscriptionPayment.create({
              data: {
                profileId: target.id,
                amountInCents: parsedInput.paidAmountInCents,
                validUntil,
                note: parsedInput.paymentNote?.trim() || null,
                recordedByUserId: ctx.user.id,
              },
            });
          }
        } else if (parsedInput.operation === "extend_trial_7") {
          await tx.profile.update({
            where: { id: target.id },
            data: {
              statusAssinatura: "teste",
              expiraEm: new Date(baseMs + 7 * 24 * 60 * 60 * 1000),
            },
          });
        } else {
          await tx.profile.update({
            where: { id: target.id },
            data: {
              statusAssinatura: "vencido",
              expiraEm: new Date(nowMs - 60 * 1000),
            },
          });
        }
      },
    );

    revalidatePath("/admin");
    revalidatePath("/");
    revalidatePath(`/espaco/${parsedInput.targetProfileId}`);

    return { ok: true };
  });

const platformSettingsSchema = z.object({
  adminName: z.string().min(2),
  adminWhatsapp: z.string().min(10),
  adminPixKey: z.string().min(3),
  monthlyPriceInCents: z.number().int().min(100),
});

export const updatePlatformSettingsAction = adminActionClient
  .inputSchema(platformSettingsSchema)
  .action(async ({ parsedInput, ctx }) => {
    await withRlsContext(
      { userId: ctx.user.id, role: "admin" },
      async (tx) => {
        await tx.platformSettings.upsert({
          where: { id: "default" },
          update: {
            adminName: parsedInput.adminName.trim(),
            adminWhatsapp: normalizeWhatsapp(parsedInput.adminWhatsapp),
            adminPixKey: parsedInput.adminPixKey.trim(),
            monthlyPriceInCents: parsedInput.monthlyPriceInCents,
          },
          create: {
            id: "default",
            adminName: parsedInput.adminName.trim(),
            adminWhatsapp: normalizeWhatsapp(parsedInput.adminWhatsapp),
            adminPixKey: parsedInput.adminPixKey.trim(),
            monthlyPriceInCents: parsedInput.monthlyPriceInCents,
          },
        });
      },
    );

    revalidatePath("/admin");
    revalidatePath("/painel");

    return { ok: true };
  });
