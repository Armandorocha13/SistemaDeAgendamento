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
        teamMembers: {
          where: { isActive: true },
          orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
          select: { id: true, name: true, workingDays: true },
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
          teamMember: { select: { name: true } },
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

type PublicProfessional = NonNullable<
  Awaited<ReturnType<typeof getPublicProfessionalById>>
>;

export function toBookingProfessional(professional: PublicProfessional) {
  return {
    id: professional.id,
    studioName: professional.studioName,
    fullName: professional.fullName,
    category: professional.category,
    bio: professional.bio,
    avatarUrl: professional.avatarUrl,
    whatsapp: professional.whatsapp,
    address: professional.address,
    neighborhood: professional.neighborhood,
    city: professional.city,
    autoBlockEnabled: professional.autoBlockEnabled,
    workingDays: professional.workingDays,
    openTime: professional.openTime,
    closeTime: professional.closeTime,
    lunchStart: professional.lunchStart,
    lunchEnd: professional.lunchEnd,
    services: professional.services,
    blockedDates: professional.blockedSlots.map((slot) => slot.dateStr),
    pixKey: professional.depositEnabled ? professional.pixKey : null,
    depositEnabled: professional.depositEnabled,
    depositType: professional.depositType,
    depositValue: professional.depositValue,
    depositNote: professional.depositNote,
    teamMembers: professional.teamMembers,
  };
}

export async function getCustomerBookingForReschedule(
  bookingId: string,
  normalizedWhatsapp: string,
) {
  const todayStr = getTodaySaoPauloDateStr();

  return withRlsContext(
    { role: "anon", customerWhatsapp: normalizedWhatsapp },
    async (tx) => {
      return tx.booking.findFirst({
        where: {
          id: bookingId,
          customerWhatsapp: normalizedWhatsapp,
          status: { in: ["pendente", "confirmado"] },
          dateStr: { gte: todayStr },
        },
        select: {
          id: true,
          profileId: true,
          dateStr: true,
          startTimeStr: true,
          endTimeStr: true,
          servicesSummary: true,
          totalDurationMinutes: true,
          cleanupMinutes: true,
          customerName: true,
          customerWhatsapp: true,
          teamMemberId: true,
          teamMember: { select: { name: true } },
        },
      });
    },
  );
}
