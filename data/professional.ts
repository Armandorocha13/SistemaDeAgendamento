import { withRlsContext } from "@/lib/prisma";

export async function getProfessionalDashboardData(params: {
  userId: string;
  role: "admin" | "profissional";
  profileId: string;
  dateStr: string;
}) {
  const { userId, role, profileId, dateStr } = params;
  const monthPrefix = dateStr.slice(0, 7);

  return withRlsContext({ userId, role }, async (tx) => {
    const [
      dayBookings,
      dayBlockedSlots,
      fullDayBlockedDates,
      services,
      monthBookings,
      allBookingsForClients,
      customerNotes,
    ] = await Promise.all([
      tx.booking.findMany({
        where: {
          profileId,
          dateStr,
        },
        orderBy: [{ startTimeStr: "asc" }, { createdAt: "asc" }],
      }),
      tx.blockedSlot.findMany({
        where: {
          profileId,
          dateStr,
        },
        orderBy: { startTimeStr: "asc" },
      }),
      tx.blockedSlot.findMany({
        where: {
          profileId,
          isFullDay: true,
        },
        select: { id: true, dateStr: true, reason: true },
        orderBy: { dateStr: "asc" },
      }),
      tx.service.findMany({
        where: { profileId },
        orderBy: [{ isActive: "desc" }, { name: "asc" }],
      }),
      tx.booking.findMany({
        where: {
          profileId,
          dateStr: { startsWith: monthPrefix },
          status: { not: "cancelado" },
        },
        select: {
          id: true,
          dateStr: true,
          startTimeStr: true,
          customerName: true,
          servicesSummary: true,
          totalPriceInCents: true,
          status: true,
          paymentStatus: true,
          paymentMethod: true,
        },
        orderBy: [{ dateStr: "desc" }, { startTimeStr: "desc" }],
      }),
      tx.booking.findMany({
        where: { profileId },
        orderBy: [{ dateStr: "desc" }, { startTimeStr: "desc" }],
        take: 500,
      }),
      tx.customerNote.findMany({
        where: { profileId },
      }),
    ]);

    return {
      dayBookings,
      dayBlockedSlots,
      fullDayBlockedDates,
      services,
      monthBookings,
      allBookingsForClients,
      customerNotes,
    };
  });
}
