import { withRlsContext } from "@/lib/prisma";
import { buildBookingAccessPath } from "@/lib/booking-access";
import {
  addDaysToDateStr,
  getTodaySaoPauloDateStr,
} from "@/lib/schedule-utils";

export async function getProfessionalDashboardData(params: {
  userId: string;
  role: "admin" | "profissional";
  profileId: string;
  dateStr: string;
}) {
  const { userId, role, profileId, dateStr } = params;
  const monthPrefix = dateStr.slice(0, 7);
  const tomorrowDateStr = addDaysToDateStr(getTodaySaoPauloDateStr(), 1);

  return withRlsContext({ userId, role }, async (tx) => {
    const [
      dayBookings,
      dayBlockedSlots,
      fullDayBlockedDates,
      services,
      monthBookings,
      allBookingsForClients,
      customerNotes,
      tomorrowBookings,
      teamMembers,
    ] = await Promise.all([
      tx.booking.findMany({
        where: {
          profileId,
          dateStr,
        },
        include: { teamMember: { select: { name: true } } },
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
      tx.booking.findMany({
        where: {
          profileId,
          dateStr: tomorrowDateStr,
          status: { in: ["pendente", "confirmado"] },
        },
        select: {
          id: true,
          customerName: true,
          customerWhatsapp: true,
          dateStr: true,
          startTimeStr: true,
          servicesSummary: true,
        },
        orderBy: { startTimeStr: "asc" },
      }),
      tx.teamMember.findMany({
        where: { profileId },
        orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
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
      tomorrowBookings: tomorrowBookings.map((booking) => ({
        ...booking,
        customerLinkPath: buildBookingAccessPath(booking.id),
      })),
      tomorrowDateStr,
      teamMembers,
    };
  });
}
