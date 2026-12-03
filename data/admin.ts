import { withRlsContext } from "@/lib/prisma";
import {
  buildSaoPauloDateTime,
  getTodaySaoPauloDateStr,
} from "@/lib/schedule-utils";

const RECENT_PAYMENTS_PER_PROFESSIONAL = 5;

function getCurrentMonthStart(): Date {
  const [year, month] = getTodaySaoPauloDateStr().split("-");
  return buildSaoPauloDateTime(`${year}-${month}-01`, "00:00");
}

export async function getAdminDashboardData(userId: string) {
  return withRlsContext({ userId, role: "admin" }, async (tx) => {
    const [professionals, settings, monthRevenue] = await Promise.all([
      tx.profile.findMany({
        where: { role: "profissional" },
        orderBy: { createdAt: "desc" },
        include: {
          subscriptionPayments: {
            orderBy: { paidAt: "desc" },
            take: RECENT_PAYMENTS_PER_PROFESSIONAL,
            select: { id: true, amountInCents: true, paidAt: true, note: true },
          },
        },
      }),
      tx.platformSettings.findUnique({
        where: { id: "default" },
      }),
      tx.subscriptionPayment.aggregate({
        where: { paidAt: { gte: getCurrentMonthStart() } },
        _sum: { amountInCents: true },
        _count: true,
      }),
    ]);

    return {
      professionals,
      monthRevenue: {
        totalInCents: monthRevenue._sum.amountInCents ?? 0,
        paymentsCount: monthRevenue._count,
      },
      settings: settings ?? {
        id: "default",
        adminName: "Administração Hora Certa",
        adminWhatsapp: "11999990000",
        adminPixKey: "pagamentos@horacerta.app",
        monthlyPriceInCents: 1499,
        updatedAt: new Date(),
      },
    };
  });
}
