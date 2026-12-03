import type { DepositType } from "@/lib/deposit";

export interface BookingServiceItem {
  id: string;
  name: string;
  description: string | null;
  priceInCents: number;
  durationMinutes: number;
  cleanupMinutes: number;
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
  depositEnabled: boolean;
  depositType: DepositType;
  depositValue: number;
  depositNote: string | null;
}

export type BookingStep = 1 | 2 | 3 | 4;

export interface ConfirmedBooking {
  bookingId: string;
  dateStr: string;
  startTimeStr: string;
  endTimeStr: string;
  servicesSummary: string;
  totalPriceInCents: number;
  totalDurationMinutes: number;
  customerName: string;
  customerWhatsapp: string;
  depositAmountInCents: number;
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
