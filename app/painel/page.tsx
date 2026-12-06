import { redirect } from "next/navigation";
import { getSessionAndProfile } from "@/lib/auth";
import { getPlatformSettings } from "@/data/public";
import { getProfessionalDashboardData } from "@/data/professional";
import {
  getTodaySaoPauloDateStr,
  isProfileSubscriptionActive,
} from "@/lib/schedule-utils";
import { ExpiredSubscriptionScreen } from "@/components/painel/expired-subscription-screen";
import { ProfessionalDashboard } from "@/components/painel/professional-dashboard";
import { CompleteProfileForm } from "@/components/auth/complete-profile-form";

export const dynamic = "force-dynamic";

export default async function PainelPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string; date?: string }>;
}) {
  const { user, profile } = await getSessionAndProfile();

  if (!user) {
    redirect("/entrar");
  }

  if (!profile) {
    return (
      <CompleteProfileForm
        userName={user.name || ""}
        userEmail={user.email}
      />
    );
  }

  if (profile.role !== "admin" && !isProfileSubscriptionActive(profile)) {
    const settings = await getPlatformSettings();
    return (
      <ExpiredSubscriptionScreen
        studioName={profile.studioName}
        email={profile.email}
        expiraEm={profile.expiraEm}
        adminWhatsapp={settings.adminWhatsapp}
        adminPixKey={settings.adminPixKey}
        monthlyPriceInCents={settings.monthlyPriceInCents}
      />
    );
  }

  const params = await searchParams;
  const selectedDateStr =
    params.date && /^\d{4}-\d{2}-\d{2}$/.test(params.date)
      ? params.date
      : getTodaySaoPauloDateStr();

  const validTabs = ["agenda", "servicos", "equipe", "clientes", "config"] as const;
  const activeTab = validTabs.includes(
    params.tab as (typeof validTabs)[number],
  )
    ? (params.tab as (typeof validTabs)[number])
    : "agenda";

  const [dashboardData, platformSettings] = await Promise.all([
    getProfessionalDashboardData({
      userId: user.id,
      role: profile.role,
      profileId: profile.id,
      dateStr: selectedDateStr,
    }),
    getPlatformSettings(),
  ]);

  return (
    <ProfessionalDashboard
      activeTab={activeTab}
      selectedDateStr={selectedDateStr}
      profile={profile}
      dayBookings={dashboardData.dayBookings}
      dayBlockedSlots={dashboardData.dayBlockedSlots}
      services={dashboardData.services}
      monthBookings={dashboardData.monthBookings}
      allBookingsForClients={dashboardData.allBookingsForClients}
      customerNotes={dashboardData.customerNotes}
      tomorrowBookings={dashboardData.tomorrowBookings}
      tomorrowDateStr={dashboardData.tomorrowDateStr}
      teamMembers={dashboardData.teamMembers}
      billing={{
        adminWhatsapp: platformSettings.adminWhatsapp,
        adminPixKey: platformSettings.adminPixKey,
        monthlyPriceInCents: platformSettings.monthlyPriceInCents,
      }}
    />
  );
}
