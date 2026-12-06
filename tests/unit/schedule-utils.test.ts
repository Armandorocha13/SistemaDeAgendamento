import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  type ScheduleConfig,
  addDaysToDateStr,
  computeAvailableTimeSlots,
  getWeekdayFromDateStr,
  groupTimeSlotsByPeriod,
  isProfileSubscriptionActive,
  minutesToTime,
  timeToMinutes,
} from "@/lib/schedule-utils";

const config: ScheduleConfig = {
  workingDays: [1, 2, 3, 4, 5, 6],
  openTime: "09:00",
  closeTime: "18:00",
  lunchStart: "12:00",
  lunchEnd: "13:00",
  slotIntervalMinutes: 30,
  autoBlockEnabled: true,
};

// Terça-feira, 15/12/2026, 10h em São Paulo.
const NOW = new Date("2026-12-15T10:00:00-03:00");
const TUESDAY = "2026-12-22";

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(NOW);
});
afterEach(() => vi.useRealTimers());

describe("horas e datas", () => {
  it("converte hora em minutos e volta", () => {
    expect(timeToMinutes("09:30")).toBe(570);
    expect(minutesToTime(570)).toBe("09:30");
  });

  it("soma dias atravessando o mês e o ano", () => {
    expect(addDaysToDateStr("2026-12-31", 1)).toBe("2027-01-01");
    expect(addDaysToDateStr("2026-03-01", -1)).toBe("2026-02-28");
  });

  it("acha o dia da semana", () => {
    expect(getWeekdayFromDateStr("2026-12-20")).toBe(0);
    expect(getWeekdayFromDateStr(TUESDAY)).toBe(2);
  });
});

describe("horários livres", () => {
  const base = {
    dateStr: TUESDAY,
    requiredDurationMinutes: 60,
    config,
    bookings: [],
    blockedSlots: [],
  };

  it("pula o almoço", () => {
    const slots = computeAvailableTimeSlots(base);
    expect(slots).toContain("11:00");
    expect(slots).not.toContain("11:30");
    expect(slots).not.toContain("12:00");
    expect(slots).toContain("13:00");
  });

  it("não deixa o atendimento passar do fechamento", () => {
    const slots = computeAvailableTimeSlots(base);
    expect(slots.at(-1)).toBe("17:00");
  });

  it("não oferece dia de folga nem dia no passado", () => {
    expect(computeAvailableTimeSlots({ ...base, dateStr: "2026-12-20" })).toEqual([]);
    expect(computeAvailableTimeSlots({ ...base, dateStr: "2026-12-10" })).toEqual([]);
  });

  it("tira o horário já agendado e a higienização depois dele", () => {
    const slots = computeAvailableTimeSlots({
      ...base,
      requiredDurationMinutes: 30,
      bookings: [
        {
          id: "b1",
          startTimeStr: "09:00",
          endTimeStr: "09:30",
          totalDurationMinutes: 30,
          cleanupMinutes: 30,
          status: "confirmado",
        },
      ],
    });
    expect(slots).not.toContain("09:00");
    expect(slots).not.toContain("09:30");
    expect(slots).toContain("10:00");
  });

  it("agendamento cancelado libera o horário", () => {
    const slots = computeAvailableTimeSlots({
      ...base,
      bookings: [
        {
          id: "b1",
          startTimeStr: "09:00",
          endTimeStr: "10:00",
          totalDurationMinutes: 60,
          cleanupMinutes: 0,
          status: "cancelado",
        },
      ],
    });
    expect(slots).toContain("09:00");
  });

  it("respeita bloqueio manual e dia inteiro bloqueado", () => {
    const partial = computeAvailableTimeSlots({
      ...base,
      requiredDurationMinutes: 30,
      blockedSlots: [
        { id: "x", isFullDay: false, startTimeStr: "14:00", endTimeStr: "15:00" },
      ],
    });
    expect(partial).not.toContain("14:00");
    expect(partial).not.toContain("14:30");
    expect(partial).toContain("15:00");

    expect(
      computeAvailableTimeSlots({
        ...base,
        blockedSlots: [{ id: "y", isFullDay: true, startTimeStr: null, endTimeStr: null }],
      }),
    ).toEqual([]);
  });

  it("hoje só oferece horários com folga de 10 minutos", () => {
    const slots = computeAvailableTimeSlots({
      ...base,
      dateStr: "2026-12-15",
      requiredDurationMinutes: 30,
    });
    expect(slots).not.toContain("10:00");
    expect(slots).not.toContain("09:30");
    expect(slots).toContain("10:30");
  });
});

describe("assinatura e períodos", () => {
  it("assinatura vencida ou expirada não está ativa", () => {
    const future = new Date("2026-12-20T00:00:00-03:00");
    const past = new Date("2026-12-01T00:00:00-03:00");
    expect(isProfileSubscriptionActive({ statusAssinatura: "ativo", expiraEm: future })).toBe(true);
    expect(isProfileSubscriptionActive({ statusAssinatura: "teste", expiraEm: past })).toBe(false);
    expect(isProfileSubscriptionActive({ statusAssinatura: "vencido", expiraEm: future })).toBe(false);
  });

  it("agrupa horários em manhã, tarde e noite", () => {
    const groups = groupTimeSlotsByPeriod(["09:00", "13:00", "18:30"]);
    expect(groups.map((g) => g.key)).toEqual(["manha", "tarde", "noite"]);
  });
});
