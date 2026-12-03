import type { Prisma } from "@prisma/client";
import {
  computeAvailableTimeSlots,
  timeToMinutes,
  type ScheduleConfig,
} from "@/lib/schedule-utils";

type Tx = Prisma.TransactionClient;

import { ANY_TEAM_MEMBER } from "@/lib/constants";

export function activePublicProfileWhere(profileId: string, now = new Date()) {
  return {
    id: profileId,
    role: "profissional" as const,
    vitrineAtiva: true,
    statusAssinatura: { in: ["teste" as const, "ativo" as const] },
    expiraEm: { gt: now },
  };
}

export interface AvailabilityProfile {
  id: string;
  workingDays: number[];
  openTime: string;
  closeTime: string;
  lunchStart: string | null;
  lunchEnd: string | null;
  slotIntervalMinutes: number;
  autoBlockEnabled: boolean;
}

interface DayBooking {
  id: string;
  startTimeStr: string;
  endTimeStr: string;
  totalDurationMinutes: number;
  cleanupMinutes: number;
  status: string;
  teamMemberId: string | null;
}

export interface DayAvailability {
  slots: string[];
  bookings: DayBooking[];
  hasTeam: boolean;
  memberIdsBySlot: Record<string, string[]>;
  bookingCountByMember: Record<string, number>;
}

function bookingsForMember(bookings: DayBooking[], memberId: string) {
  return bookings.filter(
    (booking) => booking.teamMemberId === memberId || booking.teamMemberId === null,
  );
}

export async function loadDayAvailability(
  tx: Tx,
  params: {
    profile: AvailabilityProfile;
    dateStr: string;
    requiredDurationMinutes: number;
    ignoreBookingId?: string;
    teamMemberId?: string;
  },
): Promise<DayAvailability> {
  const { profile, dateStr, requiredDurationMinutes, ignoreBookingId } = params;

  const [bookings, blockedSlots, teamMembers] = await Promise.all([
    tx.booking.findMany({
      where: {
        profileId: profile.id,
        dateStr,
        status: { not: "cancelado" },
        ...(ignoreBookingId ? { id: { not: ignoreBookingId } } : {}),
      },
      select: {
        id: true,
        startTimeStr: true,
        endTimeStr: true,
        totalDurationMinutes: true,
        cleanupMinutes: true,
        status: true,
        teamMemberId: true,
      },
    }),
    tx.blockedSlot.findMany({
      where: { profileId: profile.id, dateStr },
      select: {
        id: true,
        isFullDay: true,
        startTimeStr: true,
        endTimeStr: true,
        reason: true,
      },
    }),
    tx.teamMember.findMany({
      where: { profileId: profile.id, isActive: true },
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    }),
  ]);

  const baseConfig: ScheduleConfig = {
    workingDays: profile.workingDays,
    openTime: profile.openTime,
    closeTime: profile.closeTime,
    lunchStart: profile.lunchStart,
    lunchEnd: profile.lunchEnd,
    slotIntervalMinutes: profile.slotIntervalMinutes,
    autoBlockEnabled: profile.autoBlockEnabled,
  };

  if (teamMembers.length === 0) {
    return {
      slots: computeAvailableTimeSlots({
        dateStr,
        requiredDurationMinutes,
        config: baseConfig,
        bookings,
        blockedSlots,
      }),
      bookings,
      hasTeam: false,
      memberIdsBySlot: {},
      bookingCountByMember: {},
    };
  }

  const requestedMemberId =
    params.teamMemberId && params.teamMemberId !== ANY_TEAM_MEMBER
      ? params.teamMemberId
      : null;
  const candidateMembers = requestedMemberId
    ? teamMembers.filter((member) => member.id === requestedMemberId)
    : teamMembers;

  const memberIdsBySlot: Record<string, string[]> = {};
  const bookingCountByMember: Record<string, number> = {};

  for (const member of candidateMembers) {
    const memberBookings = bookingsForMember(bookings, member.id);
    bookingCountByMember[member.id] = bookings.filter(
      (booking) => booking.teamMemberId === member.id,
    ).length;

    const memberSlots = computeAvailableTimeSlots({
      dateStr,
      requiredDurationMinutes,
      config: {
        ...baseConfig,
        workingDays: member.workingDays,
        openTime: member.openTime,
        closeTime: member.closeTime,
        lunchStart: member.lunchStart,
        lunchEnd: member.lunchEnd,
      },
      bookings: memberBookings,
      blockedSlots,
    });

    for (const slot of memberSlots) {
      memberIdsBySlot[slot] = [...(memberIdsBySlot[slot] ?? []), member.id];
    }
  }

  return {
    slots: Object.keys(memberIdsBySlot).sort(),
    bookings,
    hasTeam: true,
    memberIdsBySlot,
    bookingCountByMember,
  };
}

export function pickTeamMemberForSlot(
  availability: DayAvailability,
  startTimeStr: string,
): string | null {
  const candidates = availability.memberIdsBySlot[startTimeStr] ?? [];
  if (candidates.length === 0) return null;
  return [...candidates].sort(
    (a, b) =>
      (availability.bookingCountByMember[a] ?? 0) -
      (availability.bookingCountByMember[b] ?? 0),
  )[0];
}

export function overlapsExistingBookings(
  bookings: Pick<DayBooking, "startTimeStr" | "totalDurationMinutes" | "cleanupMinutes" | "teamMemberId">[],
  startMinutes: number,
  blockEndMinutes: number,
  teamMemberId: string | null = null,
): boolean {
  return bookings
    .filter(
      (booking) =>
        teamMemberId === null ||
        booking.teamMemberId === null ||
        booking.teamMemberId === teamMemberId,
    )
    .some((booking) => {
      const bookingStart = timeToMinutes(booking.startTimeStr);
      const bookingEnd =
        bookingStart + booking.totalDurationMinutes + (booking.cleanupMinutes || 0);
      return startMinutes < bookingEnd && blockEndMinutes > bookingStart;
    });
}
