"use server";

import { z } from "zod";
import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { returnValidationErrors } from "next-safe-action";
import { actionClient } from "@/lib/action-client";
import { auth } from "@/lib/auth";
import { prisma, withRlsContext } from "@/lib/prisma";
import { normalizeWhatsapp } from "@/lib/format";
import { businessFieldSchema } from "@/lib/schemas";
import { PASSWORD_MIN_LENGTH } from "@/lib/constants";
import {
  RATE_LIMIT_MESSAGE,
  consumeRateLimit,
  getClientIp,
} from "@/lib/rate-limit";

const registerSchema = z.object({
  fullName: z.string().min(2, "Informe seu nome completo."),
  studioName: z.string().min(2, "Informe o nome do espaço ou atendimento."),
  category: businessFieldSchema,
  whatsapp: z.string().min(10, "Informe um WhatsApp válido com DDD."),
  neighborhood: z.string().min(2, "Informe o bairro."),
  city: z.string().min(2, "Informe a cidade."),
  address: z.string().optional(),
  email: z.string().email("Informe um e-mail válido."),
  password: z
    .string()
    .min(PASSWORD_MIN_LENGTH, `A senha deve ter pelo menos ${PASSWORD_MIN_LENGTH} caracteres.`)
    .max(128),
});

export const registerProfessionalAction = actionClient
  .inputSchema(registerSchema)
  .action(async ({ parsedInput }) => {
    const isWithinLimit = await consumeRateLimit({
      key: `cadastro:ip:${await getClientIp()}`,
      max: 3,
      windowSeconds: 60 * 60,
    });
    if (!isWithinLimit) {
      returnValidationErrors(registerSchema, { _errors: [RATE_LIMIT_MESSAGE] });
    }

    const normalizedWhatsapp = normalizeWhatsapp(parsedInput.whatsapp);
    if (normalizedWhatsapp.length < 10) {
      returnValidationErrors(registerSchema, {
        whatsapp: { _errors: ["Informe um WhatsApp válido com DDD."] },
      });
    }

    const existingUser = await prisma.user.findUnique({
      where: { email: parsedInput.email.toLowerCase() },
    });

    if (existingUser) {
      returnValidationErrors(registerSchema, {
        email: { _errors: ["Este e-mail já está cadastrado."] },
      });
    }

    const signUpResult = await auth.api.signUpEmail({
      body: {
        name: parsedInput.fullName.trim(),
        email: parsedInput.email.trim().toLowerCase(),
        password: parsedInput.password,
      },
      headers: await headers(),
    });

    if (!signUpResult?.user) {
      returnValidationErrors(registerSchema, {
        _errors: ["Não foi possível criar sua conta. Tente novamente."],
      });
    }

    const trialEndsAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

    await withRlsContext(
      { userId: signUpResult.user.id, role: "profissional" },
      async (tx) => {
        const profile = await tx.profile.create({
          data: {
            userId: signUpResult.user.id,
            role: "profissional",
            statusAssinatura: "teste",
            expiraEm: trialEndsAt,
            fullName: parsedInput.fullName.trim(),
            studioName: parsedInput.studioName.trim(),
            category: parsedInput.category,
            bio: `Atendimento especializado em ${parsedInput.category} com hora marcada.`,
            whatsapp: normalizedWhatsapp,
            email: parsedInput.email.trim().toLowerCase(),
            address: parsedInput.address?.trim() || "",
            neighborhood: parsedInput.neighborhood.trim(),
            city: parsedInput.city.trim(),
            vitrineAtiva: true,
            autoBlockEnabled: false,
            workingDays: [1, 2, 3, 4, 5, 6],
            openTime: "09:00",
            closeTime: "19:00",
            lunchStart: "12:00",
            lunchEnd: "13:00",
            slotIntervalMinutes: 30,
          },
        });

        await tx.service.create({
          data: {
            profileId: profile.id,
            name: `Atendimento ${parsedInput.category}`,
            description: "Serviço inicial criado automaticamente (edite em Meus Serviços).",
            priceInCents: 6000,
            durationMinutes: 60,
            cleanupMinutes: 10,
            isActive: true,
            showInShowcase: true,
          },
        });
      },
    );

    revalidatePath("/");
    revalidatePath("/painel");

    return { ok: true };
  });
