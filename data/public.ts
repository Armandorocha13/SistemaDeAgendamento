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

const customerBookingSelect = {
  id: true,
  dateStr: true,
  startTimeStr: true,
  endTimeStr: true,
  startTime: true,
  servicesSummary: true,
  totalPriceInCents: true,
  status: true,
  customerName: true,
  depositAmountInCents: true,
  depositPaid: true,
  depositRefundEligible: true,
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
      pixKey: true,
      pixKeyType: true,
      pixHolderName: true,
      depositNote: true,
    },
  },
  teamMember: { select: { name: true } },
} as const;

// Descobre de quem é o agendamento a partir do link secreto (já validado).
export async function getBookingOwnerById(bookingId: string) {
  return withRlsContext({ role: "anon" }, async (tx) => {
    return tx.booking.findUnique({
      where: { id: bookingId },
      select: { id: true, customerWhatsapp: true },
    });
  });
}

export async function getCustomerBookingsByIds(bookingIds: string[]) {
  if (bookingIds.length === 0) return [];
  const todayStr = getTodaySaoPauloDateStr();

  return withRlsContext({ role: "anon" }, async (tx) => {
    return tx.booking.findMany({
      where: {
        id: { in: bookingIds },
        dateStr: { gte: todayStr },
      },
      select: customerBookingSelect,
      orderBy: [{ dateStr: "asc" }, { startTimeStr: "asc" }],
    });
  });
}

export async function getCustomerBookingById(bookingId: string) {
  const owner = await getBookingOwnerById(bookingId);
  if (!owner) return null;

  return withRlsContext(
    { role: "anon", customerWhatsapp: owner.customerWhatsapp },
    async (tx) => {
      return tx.booking.findFirst({
        where: { id: owner.id, customerWhatsapp: owner.customerWhatsapp },
        select: customerBookingSelect,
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
      monthlyPriceInCents: 1499,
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
    pixKeyType: professional.depositEnabled ? professional.pixKeyType : null,
    pixHolderName: professional.depositEnabled
      ? professional.pixHolderName
      : null,
    depositEnabled: professional.depositEnabled,
    depositType: professional.depositType,
    depositValue: professional.depositValue,
    depositNote: professional.depositNote,
    teamMembers: professional.teamMembers,
  };
}

export async function getCustomerBookingForReschedule(bookingId: string) {
  const owner = await getBookingOwnerById(bookingId);
  if (!owner) return null;
  const todayStr = getTodaySaoPauloDateStr();

  return withRlsContext(
    { role: "anon", customerWhatsapp: owner.customerWhatsapp },
    async (tx) => {
      return tx.booking.findFirst({
        where: {
          id: owner.id,
          customerWhatsapp: owner.customerWhatsapp,
          status: { in: ["pendente", "confirmado"] },
          dateStr: { gte: todayStr },
        },
        select: {
          id: true,
          profileId: true,
          dateStr: true,
          startTimeStr: true,
          endTimeStr: true,
          startTime: true,
          depositAmountInCents: true,
          servicesSummary: true,
          totalDurationMinutes: true,
          cleanupMinutes: true,
          customerName: true,
          teamMemberId: true,
          teamMember: { select: { name: true } },
        },
      });
    },
  );
}
