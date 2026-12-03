import { withRlsContext } from "@/lib/prisma";
import { getTodaySaoPauloDateStr } from "@/lib/schedule-utils";

export async function getPublicShowcaseProfessionals(params?: {
  search?: string;
  category?: string;
}) {
  const search = params?.search?.trim() ?? "";
  const category = params?.category?.trim() ?? "";
  const now = new Date();

  return withRlsContext({ role: "anon" }, async (tx) => {
    return tx.profile.findMany({
      where: {
        role: "profissional",
        vitrineAtiva: true,
        statusAssinatura: { in: ["teste", "ativo"] },
        expiraEm: { gt: now },
        ...(category && category !== "Todos" ? { category } : {}),
        ...(search
          ? {
              OR: [
                { studioName: { contains: search, mode: "insensitive" } },
                { fullName: { contains: search, mode: "insensitive" } },
                { neighborhood: { contains: search, mode: "insensitive" } },
                { city: { contains: search, mode: "insensitive" } },
                { category: { contains: search, mode: "insensitive" } },
              ],
            }
          : {}),
      },
      include: {
        services: {
          where: {
            isActive: true,
            showInShowcase: true,
          },
          orderBy: { priceInCents: "asc" },
          take: 4,
        },
      },
      orderBy: [{ statusAssinatura: "asc" }, { studioName: "asc" }],
    });
  });
}

export async function getPublicProfessionalById(profileId: string) {
  const now = new Date();
  const todayStr = getTodaySaoPauloDateStr();

  return withRlsContext({ role: "anon" }, async (tx) => {
    return tx.profile.findFirst({
      where: {
        id: profileId,
        role: "profissional",
        vitrineAtiva: true,
        statusAssinatura: { in: ["teste", "ativo"] },
        expiraEm: { gt: now },
      },
      include: {
        services: {
          where: {
            isActive: true,
            showInShowcase: true,
          },
          orderBy: [{ priceInCents: "asc" }, { name: "asc" }],
        },
        blockedSlots: {
          where: {
            isFullDay: true,
            dateStr: { gte: todayStr },
          },
          select: {
            dateStr: true,
          },
        },
      },
    });
  });
}

export async function getCustomerBookingsByWhatsapp(normalizedWhatsapp: string) {
  const todayStr = getTodaySaoPauloDateStr();

  return withRlsContext(
    { role: "anon", customerWhatsapp: normalizedWhatsapp },
    async (tx) => {
      return tx.booking.findMany({
        where: {
          customerWhatsapp: normalizedWhatsapp,
          dateStr: { gte: todayStr },
        },
        include: {
          profile: {
            select: {
              id: true,
              studioName: true,
              fullName: true,
              category: true,
              whatsapp: true,
              address: true,
              neighborhood: true,
              city: true,
              avatarUrl: true,
            },
          },
        },
        orderBy: [{ dateStr: "asc" }, { startTimeStr: "asc" }],
      });
    },
  );
}

export async function getPlatformSettings() {
  return withRlsContext({ role: "anon" }, async (tx) => {
    const existing = await tx.platformSettings.findUnique({
      where: { id: "default" },
    });
    if (existing) return existing;
    return {
      id: "default",
      adminName: "Administração Hora Certa",
      adminWhatsapp: "11999990000",
      adminPixKey: "pagamentos@horacerta.app",
      monthlyPriceInCents: 4990,
      updatedAt: new Date(),
    };
  });
}
