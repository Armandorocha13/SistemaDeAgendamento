"use server";

import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { returnValidationErrors } from "next-safe-action";
import { actionClient } from "@/lib/action-client";
import { auth } from "@/lib/auth";
import { prisma, withRlsContext } from "@/lib/prisma";
import { normalizeWhatsapp } from "@/lib/format";
import {
  professionalOnboardingSchema,
  registerProfessionalSchema,
} from "@/lib/schemas";
import {
  RATE_LIMIT_MESSAGE,
  consumeRateLimit,
  getClientIp,
} from "@/lib/rate-limit";

async function createProfileWithDefaultService(params: {
  userId: string;
  email: string;
  avatarUrl?: string | null;
  fullName: string;
  studioName: string;
  category: string;
  whatsapp: string;
  neighborhood: string;
  city: string;
  address?: string;
}) {
  const trialEndsAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

  await withRlsContext(
    { userId: params.userId, role: "profissional" },
    async (tx) => {
      const existingProfile = await tx.profile.findUnique({
        where: { userId: params.userId },
      });
      if (existingProfile) {
        return;
      }

      const profile = await tx.profile.create({
        data: {
          userId: params.userId,
          role: "profissional",
          statusAssinatura: "teste",
          expiraEm: trialEndsAt,
          fullName: params.fullName.trim(),
          studioName: params.studioName.trim(),
          category: params.category.trim(),
          bio: `Atendimento especializado em ${params.category.trim()} com hora marcada.`,
          avatarUrl: params.avatarUrl || null,
          whatsapp: params.whatsapp,
          email: params.email.trim().toLowerCase(),
          address: params.address?.trim() || "",
          neighborhood: params.neighborhood.trim(),
          city: params.city.trim(),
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
          name: `Atendimento ${params.category.trim()}`,
          description:
            "Serviço inicial criado automaticamente (edite em Meus Serviços).",
          priceInCents: 6000,
          durationMinutes: 60,
          cleanupMinutes: 10,
          isActive: true,
          showInShowcase: true,
        },
      });
    },
  );
}

export const registerProfessionalAction = actionClient
  .inputSchema(registerProfessionalSchema)
  .action(async ({ parsedInput }) => {
    const isWithinLimit = await consumeRateLimit({
      key: `cadastro:ip:${await getClientIp()}`,
      max: 3,
      windowSeconds: 60 * 60,
    });
    if (!isWithinLimit) {
      returnValidationErrors(registerProfessionalSchema, {
        _errors: [RATE_LIMIT_MESSAGE],
      });
    }

    const normalizedWhatsapp = normalizeWhatsapp(parsedInput.whatsapp);
    if (normalizedWhatsapp.length < 10) {
      returnValidationErrors(registerProfessionalSchema, {
        whatsapp: { _errors: ["Informe um WhatsApp válido com DDD."] },
      });
    }

    const existingUser = await prisma.user.findUnique({
      where: { email: parsedInput.email.toLowerCase() },
    });

    if (existingUser) {
      returnValidationErrors(registerProfessionalSchema, {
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
      returnValidationErrors(registerProfessionalSchema, {
        _errors: ["Não foi possível criar sua conta. Tente novamente."],
      });
    }

    await createProfileWithDefaultService({
      userId: signUpResult.user.id,
      email: parsedInput.email,
      fullName: parsedInput.fullName,
      studioName: parsedInput.studioName,
      category: parsedInput.category,
      whatsapp: normalizedWhatsapp,
      neighborhood: parsedInput.neighborhood,
      city: parsedInput.city,
      address: parsedInput.address,
    });

    revalidatePath("/");
    revalidatePath("/painel");

    return { ok: true };
  });

export const completeGoogleOnboardingAction = actionClient
  .inputSchema(professionalOnboardingSchema)
  .action(async ({ parsedInput }) => {
    const isWithinLimit = await consumeRateLimit({
      key: `onboarding:ip:${await getClientIp()}`,
      max: 5,
      windowSeconds: 60 * 60,
    });
    if (!isWithinLimit) {
      returnValidationErrors(professionalOnboardingSchema, {
        _errors: [RATE_LIMIT_MESSAGE],
      });
    }

    const session = await auth.api.getSession({
      headers: await headers(),
    });
    if (!session?.user) {
      returnValidationErrors(professionalOnboardingSchema, {
        _errors: ["Sua sessão expirou. Entre com o Google novamente."],
      });
    }

    const normalizedWhatsapp = normalizeWhatsapp(parsedInput.whatsapp);
    if (normalizedWhatsapp.length < 10) {
      returnValidationErrors(professionalOnboardingSchema, {
        whatsapp: { _errors: ["Informe um WhatsApp válido com DDD."] },
      });
    }

    await createProfileWithDefaultService({
      userId: session.user.id,
      email: session.user.email,
      avatarUrl: session.user.image,
      fullName: parsedInput.fullName,
      studioName: parsedInput.studioName,
      category: parsedInput.category,
      whatsapp: normalizedWhatsapp,
      neighborhood: parsedInput.neighborhood,
      city: parsedInput.city,
      address: parsedInput.address,
    });

    revalidatePath("/");
    revalidatePath("/painel");

    return { ok: true };
  });
