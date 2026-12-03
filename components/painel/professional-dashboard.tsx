"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Briefcase,
  CalendarDays,
  ExternalLink,
  Settings,
  Sparkles,
  Users,
  UsersRound,
} from "lucide-react";
import { getDaysRemaining } from "@/lib/schedule-utils";
import { formatDateTimeBr } from "@/lib/format";
import { SubscriptionStatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import {
  AgendaTimelineTab,
  type AgendaBlockedSlot,
  type AgendaBooking,
  type AgendaService,
} from "./agenda-timeline-tab";
import { ServicesTab, type ProfessionalServiceItem } from "./services-tab";
import { ClientsCashTab } from "./clients-cash-tab";
import { ShareBookingLinkCard } from "./share-booking-link-card";
import { TeamTab } from "./team-tab";
import type { TeamMemberData } from "./team-member-form-dialog";
import {
  SubscriptionReminderBanner,
  type BillingInfo,
} from "./subscription-reminder-banner";
import { isSubscriptionExpiringSoon } from "@/lib/billing";
import {
  TomorrowRemindersCard,
  type TomorrowBooking,
} from "./tomorrow-reminders-card";
import { ChangePasswordCard } from "@/components/auth/change-password-card";
import { PushNotificationsCard } from "./push-notifications-card";
import {
  ProfileSettingsTab,
  type ProfileSettingsData,
} from "./profile-settings-tab";
import { cn } from "@/lib/utils";

type PainelTab = "agenda" | "servicos" | "equipe" | "clientes" | "config";

interface ProfessionalDashboardProps {
  activeTab: PainelTab;
  selectedDateStr: string;
  profile: ProfileSettingsData & {
    id: string;
    statusAssinatura: string;
    expiraEm: Date;
    role: string;
  };
  dayBookings: AgendaBooking[];
  dayBlockedSlots: AgendaBlockedSlot[];
  services: (ProfessionalServiceItem & AgendaService)[];
  monthBookings: {
    id: string;
    dateStr: string;
    startTimeStr: string;
    customerName: string;
    servicesSummary: string;
    totalPriceInCents: number;
    status: string;
    paymentStatus: string;
    paymentMethod: string | null;
    customerWhatsapp?: string;
  }[];
  allBookingsForClients: {
    id: string;
    customerName: string;
    customerWhatsapp: string;
    dateStr: string;
    startTimeStr: string;
    servicesSummary: string;
    totalPriceInCents: number;
    status: string;
    paymentStatus: string;
    paymentMethod: string | null;
  }[];
  customerNotes: {
    customerWhatsapp: string;
    technicalNotes: string;
  }[];
  billing: BillingInfo;
  tomorrowBookings: TomorrowBooking[];
  tomorrowDateStr: string;
  teamMembers: TeamMemberData[];
}

export function ProfessionalDashboard({
  activeTab,
  selectedDateStr,
  profile,
  dayBookings,
  dayBlockedSlots,
  services,
  monthBookings,
  allBookingsForClients,
  customerNotes,
  billing,
  tomorrowBookings,
  tomorrowDateStr,
  teamMembers,
}: ProfessionalDashboardProps) {
  const router = useRouter();
  const daysRemaining = getDaysRemaining(profile.expiraEm);

  function navigateWithParams(nextTab: PainelTab, nextDate: string) {
    router.push(`/painel?tab=${nextTab}&date=${nextDate}`);
  }

  const tabs: { id: PainelTab; label: string; icon: typeof CalendarDays }[] = [
    { id: "agenda", label: "Agenda", icon: CalendarDays },
    { id: "servicos", label: "Meus Serviços", icon: Briefcase },
    { id: "equipe", label: "Equipe", icon: UsersRound },
    { id: "clientes", label: "Clientes & Caixa", icon: Users },
    { id: "config", label: "Perfil & Regras", icon: Settings },
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 rounded-2xl border bg-card p-5 shadow-xs sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-xl font-extrabold text-foreground">
              {profile.studioName}
            </h1>
            <SubscriptionStatusBadge status={profile.statusAssinatura} />
          </div>
          <p className="text-xs text-muted-foreground">
            {profile.statusAssinatura === "teste"
              ? `Período de teste grátis: ${daysRemaining} dia(s) restante(s) (até ${formatDateTimeBr(profile.expiraEm)}).`
              : `Assinatura válida até ${formatDateTimeBr(profile.expiraEm)}.`}{" "}
            • Regra atual:{" "}
            <strong>
              {profile.autoBlockEnabled
                ? "Bloqueio Automático"
                : "Bloqueio Manual / Encaixes"}
            </strong>
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {profile.role === "profissional" && (
            <Button asChild variant="outline" size="sm" className="gap-1.5 rounded-xl">
              <Link href={`/espaco/${profile.id}`}>
                <ExternalLink className="size-3.5 text-primary" />
                <span>Ver na Vitrine</span>
              </Link>
            </Button>
          )}
          {profile.role === "admin" && (
            <Button asChild size="sm" className="gap-1.5 rounded-xl font-bold">
              <Link href="/admin">
                <Sparkles className="size-3.5" />
                <span>Administração Geral</span>
              </Link>
            </Button>
          )}
        </div>
      </div>

      {profile.role === "profissional" &&
        isSubscriptionExpiringSoon(profile) && (
          <SubscriptionReminderBanner
            studioName={profile.studioName}
            statusAssinatura={profile.statusAssinatura}
            expiraEm={profile.expiraEm}
            billing={billing}
          />
        )}

      {profile.role === "profissional" && (
        <ShareBookingLinkCard
          profileId={profile.id}
          studioName={profile.studioName}
        />
      )}

      <div className="flex gap-2 overflow-x-auto pb-1 [&::-webkit-scrollbar]:hidden">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => navigateWithParams(tab.id, selectedDateStr)}
              className={cn(
                "inline-flex shrink-0 items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-bold transition-all",
                isActive
                  ? "border-primary bg-primary text-primary-foreground shadow-xs"
                  : "bg-card text-muted-foreground hover:border-primary/40 hover:text-foreground",
              )}
            >
              <Icon className="size-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {activeTab === "agenda" && <PushNotificationsCard isPromptOnly />}

      {activeTab === "agenda" && (
        <TomorrowRemindersCard
          bookings={tomorrowBookings}
          tomorrowDateStr={tomorrowDateStr}
          studioName={profile.studioName}
          studioAddress={[profile.address, profile.neighborhood, profile.city]
            .filter(Boolean)
            .join(", ")}
        />
      )}

      {activeTab === "agenda" && (
        <AgendaTimelineTab
          studioName={profile.studioName}
          selectedDateStr={selectedDateStr}
          onChangeDate={(date) => navigateWithParams("agenda", date)}
          config={{
            workingDays: profile.workingDays,
            openTime: profile.openTime,
            closeTime: profile.closeTime,
            lunchStart: profile.lunchStart,
            lunchEnd: profile.lunchEnd,
            slotIntervalMinutes: profile.slotIntervalMinutes,
            autoBlockEnabled: profile.autoBlockEnabled,
          }}
          bookings={dayBookings}
          teamMembers={teamMembers.filter((member) => member.isActive)}
          blockedSlots={dayBlockedSlots}
          services={services}
        />
      )}

      {activeTab === "servicos" && <ServicesTab services={services} />}

      {activeTab === "equipe" && (
        <TeamTab
          teamMembers={teamMembers}
          defaults={{
            workingDays: profile.workingDays,
            openTime: profile.openTime,
            closeTime: profile.closeTime,
            lunchStart: profile.lunchStart,
            lunchEnd: profile.lunchEnd,
          }}
        />
      )}

      {activeTab === "clientes" && (
        <ClientsCashTab
          selectedDateStr={selectedDateStr}
          monthBookings={monthBookings.map((b) => ({
            ...b,
            customerWhatsapp: b.customerWhatsapp ?? "",
          }))}
          allBookings={allBookingsForClients}
          customerNotes={customerNotes}
        />
      )}

      {activeTab === "config" && (
        <>
          <ProfileSettingsTab profile={profile} />
          <PushNotificationsCard />
          <ChangePasswordCard />
        </>
      )}
    </div>
  );
}
