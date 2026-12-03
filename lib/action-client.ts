import { createSafeActionClient } from "next-safe-action";
import { getSessionAndProfile } from "./auth";
import { isProfileSubscriptionActive } from "./schedule-utils";

export const actionClient = createSafeActionClient();

export const protectedActionClient = actionClient.use(async ({ next }) => {
  const { user, profile } = await getSessionAndProfile();

  if (!user || !profile) {
    throw new Error("Não autorizado. Faça login para continuar.");
  }

  return next({
    ctx: {
      user,
      profile,
    },
  });
});

export const activeProfessionalActionClient = protectedActionClient.use(
  async ({ next, ctx }) => {
    const { profile } = ctx;
    if (profile.role !== "admin" && !isProfileSubscriptionActive(profile)) {
      throw new Error(
        "Sua assinatura está vencida. Renove seu acesso para realizar alterações.",
      );
    }
    return next({ ctx });
  },
);

export const adminActionClient = protectedActionClient.use(
  async ({ next, ctx }) => {
    if (ctx.profile.role !== "admin") {
      throw new Error("Acesso restrito à Administradora Master.");
    }
    return next({ ctx });
  },
);
