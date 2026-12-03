export interface ScheduleConfig {
  workingDays: number[];
  openTime: string;
  closeTime: string;
  lunchStart: string | null;
  lunchEnd: string | null;
  slotIntervalMinutes: number;
  autoBlockEnabled: boolean;
}

export interface ExistingBookingWindow {
  id: string;
  startTimeStr: string;
  endTimeStr: string;
  totalDurationMinutes: number;
  cleanupMinutes: number;
  status: string;
}

export interface ManualBlockWindow {
  id: string;
  isFullDay: boolean;
  startTimeStr: string | null;
  endTimeStr: string | null;
  reason?: string | null;
}

export function timeToMinutes(timeStr: string): number {
  const [hours, minutes] = timeStr.split(":").map(Number);
  return (hours || 0) * 60 + (minutes || 0);
}

export function minutesToTime(totalMinutes: number): string {
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;
}

export function getTodaySaoPauloDateStr(): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Sao_Paulo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());
  const y = parts.find((p) => p.type === "year")?.value ?? "2026";
  const m = parts.find((p) => p.type === "month")?.value ?? "01";
  const d = parts.find((p) => p.type === "day")?.value ?? "01";
  return `${y}-${m}-${d}`;
}

export function getNowSaoPauloMinutes(): number {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "America/Sao_Paulo",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).formatToParts(new Date());
  const h = Number(parts.find((p) => p.type === "hour")?.value ?? "0");
  const m = Number(parts.find((p) => p.type === "minute")?.value ?? "0");
  return h * 60 + m;
}

export function addDaysToDateStr(dateStr: string, days: number): string {
  const date = new Date(`${dateStr}T12:00:00-03:00`);
  date.setUTCDate(date.getUTCDate() + days);
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Sao_Paulo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);
  const y = parts.find((p) => p.type === "year")?.value ?? "2026";
  const m = parts.find((p) => p.type === "month")?.value ?? "01";
  const d = parts.find((p) => p.type === "day")?.value ?? "01";
  return `${y}-${m}-${d}`;
}

export function getWeekdayFromDateStr(dateStr: string): number {
  const date = new Date(`${dateStr}T12:00:00-03:00`);
  return date.getUTCDay();
}

export function buildSaoPauloDateTime(dateStr: string, timeStr: string): Date {
  return new Date(`${dateStr}T${timeStr}:00-03:00`);
}

export function computeAvailableTimeSlots(params: {
  dateStr: string;
  requiredDurationMinutes: number;
  config: ScheduleConfig;
  bookings: ExistingBookingWindow[];
  blockedSlots: ManualBlockWindow[];
}): string[] {
  const { dateStr, requiredDurationMinutes, config, bookings, blockedSlots } = params;

  const todayStr = getTodaySaoPauloDateStr();
  if (dateStr < todayStr) {
    return [];
  }

  const weekday = getWeekdayFromDateStr(dateStr);
  if (!config.workingDays.includes(weekday)) {
    return [];
  }

  if (blockedSlots.some((block) => block.isFullDay)) {
    return [];
  }

  const openMin = timeToMinutes(config.openTime);
  const closeMin = timeToMinutes(config.closeTime);
  const step = Math.max(15, config.slotIntervalMinutes || 30);
  const duration = Math.max(15, requiredDurationMinutes || 30);

  const lunchStartMin = config.lunchStart ? timeToMinutes(config.lunchStart) : null;
  const lunchEndMin = config.lunchEnd ? timeToMinutes(config.lunchEnd) : null;

  const isToday = dateStr === todayStr;
  const nowMinutes = isToday ? getNowSaoPauloMinutes() : -1;

  const activeBookings = bookings
    .filter((b) => b.status !== "cancelado")
    .map((b) => {
      const start = timeToMinutes(b.startTimeStr);
      const end = start + b.totalDurationMinutes + (b.cleanupMinutes || 0);
      return { start, end };
    });

  const manualBlocks = blockedSlots
    .filter((b) => !b.isFullDay && b.startTimeStr && b.endTimeStr)
    .map((b) => ({
      start: timeToMinutes(b.startTimeStr!),
      end: timeToMinutes(b.endTimeStr!),
    }));

  const available: string[] = [];

  for (let slotStart = openMin; slotStart + duration <= closeMin; slotStart += step) {
    const slotEnd = slotStart + duration;

    if (isToday && slotStart <= nowMinutes + 10) {
      continue;
    }

    if (
      lunchStartMin !== null &&
      lunchEndMin !== null &&
      lunchStartMin < lunchEndMin &&
      slotStart < lunchEndMin &&
      slotEnd > lunchStartMin
    ) {
      continue;
    }

    const hitsManualBlock = manualBlocks.some(
      (block) => slotStart < block.end && slotEnd > block.start,
    );
    if (hitsManualBlock) {
      continue;
    }

    if (config.autoBlockEnabled) {
      const hitsBooking = activeBookings.some(
        (booking) => slotStart < booking.end && slotEnd > booking.start,
      );
      if (hitsBooking) {
        continue;
      }
    }

    available.push(minutesToTime(slotStart));
  }

  return available;
}

export function generateDayGridSlots(config: ScheduleConfig): string[] {
  const openMin = timeToMinutes(config.openTime);
  const closeMin = timeToMinutes(config.closeTime);
  const step = Math.max(15, config.slotIntervalMinutes || 30);
  const slots: string[] = [];
  for (let min = openMin; min < closeMin; min += step) {
    slots.push(minutesToTime(min));
  }
  return slots;
}

export function isProfileSubscriptionActive(profile: {
  statusAssinatura: string;
  expiraEm: Date | string;
}): boolean {
  if (profile.statusAssinatura === "vencido") {
    return false;
  }
  const expDate =
    typeof profile.expiraEm === "string"
      ? new Date(profile.expiraEm)
      : profile.expiraEm;
  return expDate.getTime() > Date.now();
}

export function getDaysRemaining(expiraEm: Date | string): number {
  const expDate =
    typeof expiraEm === "string" ? new Date(expiraEm) : expiraEm;
  const diffMs = expDate.getTime() - Date.now();
  return Math.max(0, Math.ceil(diffMs / (1000 * 60 * 60 * 24)));
}

export interface TimeSlotPeriodGroup {
  key: "manha" | "tarde" | "noite";
  label: string;
  slots: string[];
}

export function groupTimeSlotsByPeriod(slots: string[]): TimeSlotPeriodGroup[] {
  const groups: TimeSlotPeriodGroup[] = [
    { key: "manha", label: "Manhã", slots: [] },
    { key: "tarde", label: "Tarde", slots: [] },
    { key: "noite", label: "Noite", slots: [] },
  ];

  for (const slot of slots) {
    const minutes = timeToMinutes(slot);
    if (minutes < 12 * 60) {
      groups[0].slots.push(slot);
    } else if (minutes < 18 * 60) {
      groups[1].slots.push(slot);
    } else {
      groups[2].slots.push(slot);
    }
  }

  return groups.filter((group) => group.slots.length > 0);
}
