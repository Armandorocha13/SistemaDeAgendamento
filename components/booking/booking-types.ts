import type { DepositType } from "@/lib/deposit";
import type { PixKeyType } from "@/lib/pix";
import { ANY_TEAM_MEMBER } from "@/lib/constants";

export interface BookingServiceItem {
  id: string;
  name: string;
  description: string | null;
  priceInCents: number;
  durationMinutes: number;
  cleanupMinutes: number;
}

export interface BookingTeamMember {
  id: string;
  name: string;
  workingDays: number[];
}

export interface BookingProfessional {
  id: string;
  studioName: string;
  fullName: string;
  category: string;
  bio: string;
  avatarUrl: string | null;
  whatsapp: string;
  address: string;
  neighborhood: string;
  city: string;
  autoBlockEnabled: boolean;
  workingDays: number[];
  openTime: string;
  closeTime: string;
  lunchStart: string | null;
  lunchEnd: string | null;
  services: BookingServiceItem[];
  blockedDates: string[];
  pixKey: string | null;
  pixKeyType?: PixKeyType | null;
  pixHolderName?: string | null;
  depositEnabled: boolean;
  depositType: DepositType;
  depositValue: number;
  depositNote: string | null;
  teamMembers: BookingTeamMember[];
}

export type BookingStepKey = "service" | "member" | "date" | "time" | "confirm";

export interface ConfirmedBooking {
  bookingId: string;
  accessToken: string;
  dateStr: string;
  startTimeStr: string;
  endTimeStr: string;
  servicesSummary: string;
  totalPriceInCents: number;
  totalDurationMinutes: number;
  customerName: string;
  customerWhatsapp: string;
  depositAmountInCents: number;
  teamMemberName: string | null;
}

export function formatProfessionalAddress(professional: {
  address: string;
  neighborhood: string;
  city: string;
}): string {
  return [professional.address, professional.neighborhood, professional.city]
    .filter(Boolean)
    .join(", ");
}

export function toLocalDateStr(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}


export function getEffectiveWorkingDays(
  professional: Pick<BookingProfessional, "workingDays" | "teamMembers">,
  teamMemberChoice: string = ANY_TEAM_MEMBER,
): number[] {
  if (professional.teamMembers.length === 0) return professional.workingDays;
  const members =
    teamMemberChoice === ANY_TEAM_MEMBER
      ? professional.teamMembers
      : professional.teamMembers.filter((member) => member.id === teamMemberChoice);
  return Array.from(new Set(members.flatMap((member) => member.workingDays)));
}

export function isProfessionalDateUnavailable(
  professional: Pick<BookingProfessional, "workingDays" | "blockedDates" | "teamMembers">,
  date: Date,
  teamMemberChoice: string = ANY_TEAM_MEMBER,
): boolean {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  if (date < today) return true;
  if (!getEffectiveWorkingDays(professional, teamMemberChoice).includes(date.getDay())) {
    return true;
  }
  return professional.blockedDates.includes(toLocalDateStr(date));
}
