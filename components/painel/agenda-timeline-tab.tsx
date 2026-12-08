"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useAction } from "next-safe-action/hooks";
import { ptBR } from "date-fns/locale";
import {
  AlertTriangle,
  Calendar as CalendarIcon,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Copy,
  HandCoins,
  Lock,
  MessageCircle,
  Plus,
  Unlock,
  Users,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import {
  createManualBookingAction,
  toggleBookingDepositPaidAction,
  toggleManualBlockAction,
  updateBookingStatusAction,
} from "@/actions/professional-agenda";
import {
  addDaysToDateStr,
  computeAvailableTimeSlots,
  generateDayGridSlots,
  getTodaySaoPauloDateStr,
  minutesToTime,
  timeToMinutes,
  type ScheduleConfig,
} from "@/lib/schedule-utils";
import {
  buildWhatsappUrl,
  formatCurrency,
  formatDateBr,
  formatDuration,
  formatWhatsappMask,
} from "@/lib/format";
import { PAYMENT_METHOD_LABELS } from "@/lib/constants";
import { BookingStatusBadge } from "@/components/shared/status-badge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Card } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

export interface AgendaBooking {
  id: string;
  customerName: string;
  customerWhatsapp: string;
  dateStr: string;
  startTimeStr: string;
  endTimeStr: string;
  totalDurationMinutes: number;
  cleanupMinutes: number;
  totalPriceInCents: number;
  servicesSummary: string;
  origin: "plataforma" | "manual";
  status: "pendente" | "confirmado" | "concluido" | "cancelado";
  paymentStatus: "pendente" | "pago";
  paymentMethod: "pix" | "dinheiro" | "cartao" | null;
  isOverbook: boolean;
  notes: string | null;
  depositAmountInCents: number;
  depositPaid?: boolean;
  depositRefundEligible?: boolean | null;
  teamMemberId: string | null;
  teamMember: { name: string } | null;
}

export interface AgendaBlockedSlot {
  id: string;
  dateStr: string;
  isFullDay: boolean;
  startTimeStr: string | null;
  endTimeStr: string | null;
  reason: string | null;
}

export interface AgendaService {
  id: string;
  name: string;
  priceInCents: number;
  durationMinutes: number;
  cleanupMinutes: number;
  isActive: boolean;
}

interface AgendaTimelineTabProps {
  studioName: string;
  selectedDateStr: string;
  onChangeDate: (dateStr: string) => void;
  config: ScheduleConfig;
  bookings: AgendaBooking[];
  blockedSlots: AgendaBlockedSlot[];
  services: AgendaService[];
  teamMembers: { id: string; name: string }[];
}

export function AgendaTimelineTab({
  studioName,
  selectedDateStr,
  onChangeDate,
  config,
  bookings,
  blockedSlots,
  services,
  teamMembers,
}: AgendaTimelineTabProps) {
  const router = useRouter();
  const todayStr = getTodaySaoPauloDateStr();
  const tomorrowStr = addDaysToDateStr(todayStr, 1);

  const [isCalendarOpen, setIsCalendarOpen] = useState(false);
  const [isManualModalOpen, setIsManualModalOpen] = useState(false);
  const [isBlockModalOpen, setIsBlockModalOpen] = useState(false);
  const [paymentModalBooking, setPaymentModalBooking] =
    useState<AgendaBooking | null>(null);

  // Manual booking form state
  const [manualName, setManualName] = useState("");
  const [manualWhatsapp, setManualWhatsapp] = useState("");
  const [manualTime, setManualTime] = useState(config.openTime || "09:00");
  const [manualServiceIds, setManualServiceIds] = useState<string[]>(
    services[0] ? [services[0].id] : [],
  );
  const [manualNotes, setManualNotes] = useState("");
  const [confirmOverbook, setConfirmOverbook] = useState(false);
  const [manualMemberId, setManualMemberId] = useState(teamMembers[0]?.id ?? "");

  // Block modal state
  const [blockFullDay, setBlockFullDay] = useState(false);
  const [blockStart, setBlockStart] = useState("14:00");
  const [blockEnd, setBlockEnd] = useState("15:00");
  const [blockReason, setBlockReason] = useState("Compromisso pessoal");

  const { execute: runManualBooking, isExecuting: isSavingManual } = useAction(
    createManualBookingAction,
    {
      onSuccess: () => {
        toast.success("Agendamento manual adicionado!");
        setIsManualModalOpen(false);
        setManualName("");
        setManualWhatsapp("");
        setManualNotes("");
        setConfirmOverbook(false);
        router.refresh();
      },
      onError: ({ error }) => {
        toast.error(
          error.validationErrors?._errors?.[0] ||
            error.validationErrors?.customerWhatsapp?._errors?.[0] ||
            error.serverError ||
            "Erro ao salvar agendamento.",
        );
      },
    },
  );

  const { execute: runStatusUpdate, isExecuting: isUpdatingStatus } = useAction(
    updateBookingStatusAction,
    {
      onSuccess: () => {
        toast.success("Status atualizado!");
        setPaymentModalBooking(null);
        router.refresh();
      },
      onError: ({ error }) => {
        toast.error(error.serverError || "Erro ao atualizar status.");
      },
    },
  );

  const { execute: runToggleDeposit, isExecuting: isTogglingDeposit } =
    useAction(toggleBookingDepositPaidAction, {
      onSuccess: () => {
        toast.success("Status do sinal atualizado!");
        router.refresh();
      },
      onError: ({ error }) => {
        toast.error(error.serverError || "Erro ao atualizar status do sinal.");
      },
    });

  const { execute: runToggleBlock, isExecuting: isTogglingBlock } = useAction(
    toggleManualBlockAction,
    {
      onSuccess: () => {
        toast.success("Bloqueio atualizado!");
        setIsBlockModalOpen(false);
        router.refresh();
      },
      onError: ({ error }) => {
        toast.error(error.serverError || "Erro ao atualizar bloqueio.");
      },
    },
  );

  const activeDayBookings = useMemo(
    () => bookings.filter((b) => b.status !== "cancelado"),
    [bookings],
  );

  const nextClient = useMemo(() => {
    const upcoming = activeDayBookings.filter(
      (b) => b.status === "pendente" || b.status === "confirmado",
    );
    return upcoming[0] ?? null;
  }, [activeDayBookings]);

  const dayRevenue = useMemo(() => {
    const predicted = activeDayBookings.reduce(
      (acc, b) => acc + b.totalPriceInCents,
      0,
    );
    const paid = activeDayBookings
      .filter((b) => b.paymentStatus === "pago")
      .reduce((acc, b) => acc + b.totalPriceInCents, 0);
    return { predicted, paid };
  }, [activeDayBookings]);

  const fullDayBlock = blockedSlots.find((b) => b.isFullDay);

  const gridSlots = useMemo(() => {
    const base = generateDayGridSlots(config);
    const extraTimes = bookings
      .map((b) => b.startTimeStr)
      .filter((t) => !base.includes(t));
    return Array.from(new Set([...base, ...extraTimes])).sort();
  }, [config, bookings]);

  // Check manual booking conflict in real time
  const manualDurationTotal = useMemo(() => {
    return services
      .filter((s) => manualServiceIds.includes(s.id))
      .reduce((acc, s) => acc + s.durationMinutes, 0);
  }, [services, manualServiceIds]);

  const hasManualConflict = useMemo(() => {
    if (!manualTime || manualDurationTotal <= 0) return false;
    const candStart = timeToMinutes(manualTime);
    const candEnd = candStart + manualDurationTotal;
    return activeDayBookings
      .filter(
        (b) =>
          !manualMemberId ||
          b.teamMemberId === null ||
          b.teamMemberId === manualMemberId,
      )
      .some((b) => {
        const bStart = timeToMinutes(b.startTimeStr);
        const bEnd = bStart + b.totalDurationMinutes;
        return candStart < bEnd && candEnd > bStart;
      });
  }, [manualTime, manualDurationTotal, activeDayBookings, manualMemberId]);

  function handleCopyFreeSlots() {
    const minDuration =
      services.filter((s) => s.isActive)[0]?.durationMinutes ||
      config.slotIntervalMinutes ||
      30;

    const freeSlots = computeAvailableTimeSlots({
      dateStr: selectedDateStr,
      requiredDurationMinutes: minDuration,
      config,
      bookings,
      blockedSlots,
    });

    if (freeSlots.length === 0) {
      toast.info("Não há horários livres disponíveis para esta data.");
      return;
    }

    const formattedText = [
      `✨ *Horários livres — ${studioName}*`,
      `📅 Data: *${formatDateBr(selectedDateStr)}*`,
      ``,
      ...freeSlots.map((slot) => `• ${slot}`),
      ``,
      `Agende direto pela Hora Certa ou responda aqui! 💚`,
    ].join("\n");

    navigator.clipboard.writeText(formattedText);
    toast.success(`${freeSlots.length} horários livres copiados!`);
  }

  function handleQuickSlotBlock(slotTime: string) {
    const startMin = timeToMinutes(slotTime);
    const endTime = minutesToTime(
      startMin + Math.max(15, config.slotIntervalMinutes || 30),
    );
    runToggleBlock({
      dateStr: selectedDateStr,
      isFullDay: false,
      startTimeStr: slotTime,
      endTimeStr: endTime,
      reason: "Horário fechado",
    });
  }

  function openManualModalAt(timeStr?: string) {
    if (timeStr) setManualTime(timeStr);
    setConfirmOverbook(false);
    setIsManualModalOpen(true);
  }

  function submitManualBooking(e: React.FormEvent) {
    e.preventDefault();
    runManualBooking({
      dateStr: selectedDateStr,
      startTimeStr: manualTime,
      customerName: manualName,
      customerWhatsapp: manualWhatsapp,
      serviceIds: manualServiceIds,
      notes: manualNotes,
      confirmOverbook,
      teamMemberId: manualMemberId || undefined,
    });
  }

  return (
    <div className="space-y-5">
      {/* Seletor de Data */}
      <div className="flex flex-col gap-3 rounded-2xl border bg-card p-4 shadow-xs sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant={selectedDateStr === todayStr ? "default" : "outline"}
            size="sm"
            onClick={() => onChangeDate(todayStr)}
            className="rounded-xl font-bold"
          >
            Hoje
          </Button>
          <Button
            variant={selectedDateStr === tomorrowStr ? "default" : "outline"}
            size="sm"
            onClick={() => onChangeDate(tomorrowStr)}
            className="rounded-xl font-bold"
          >
            Amanhã
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setIsCalendarOpen(true)}
            className="gap-1.5 rounded-xl font-semibold"
          >
            <CalendarIcon className="size-4 text-primary" />
            <span>{formatDateBr(selectedDateStr)}</span>
          </Button>
          <div className="flex items-center gap-1">
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={() => onChangeDate(addDaysToDateStr(selectedDateStr, -1))}
              aria-label="Dia anterior"
            >
              <ChevronLeft className="size-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={() => onChangeDate(addDaysToDateStr(selectedDateStr, 1))}
              aria-label="Próximo dia"
            >
              <ChevronRight className="size-4" />
            </Button>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handleCopyFreeSlots}
            className="gap-1.5 rounded-xl font-semibold"
          >
            <Copy className="size-4 text-primary" />
            <span>Copiar Horários Livres</span>
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setIsBlockModalOpen(true)}
            className="gap-1.5 rounded-xl border-coral/40 text-coral-text hover:bg-coral-surface"
          >
            <Lock className="size-4" />
            <span>Bloquear</span>
          </Button>
          <Button
            size="sm"
            onClick={() => openManualModalAt()}
            className="gap-1.5 rounded-xl font-bold"
          >
            <Plus className="size-4" />
            <span>Novo Encaixe / Manual</span>
          </Button>
        </div>
      </div>

      {/* 3 Cards de Resumo */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <Card className="rounded-2xl border bg-card p-4 shadow-xs">
          <p className="text-xs font-semibold text-muted-foreground">
            Atendimentos do Dia
          </p>
          <p className="mt-1 text-2xl font-extrabold text-foreground">
            {activeDayBookings.length}
          </p>
          <p className="mt-0.5 text-xs text-muted-foreground">
            {bookings.filter((b) => b.status === "cancelado").length} cancelado(s)
          </p>
        </Card>

        <Card className="rounded-2xl border bg-card p-4 shadow-xs">
          <p className="text-xs font-semibold text-muted-foreground">
            Próximo Cliente
          </p>
          {nextClient ? (
            <>
              <p className="mt-1 truncate text-lg font-extrabold text-foreground">
                {nextClient.startTimeStr} • {nextClient.customerName}
              </p>
              <p className="mt-0.5 truncate text-xs text-muted-foreground">
                {nextClient.servicesSummary}
              </p>
            </>
          ) : (
            <>
              <p className="mt-1 text-lg font-bold text-muted-foreground">
                Sem pendentes
              </p>
              <p className="mt-0.5 text-xs text-muted-foreground">
                Nenhum atendimento aguardando
              </p>
            </>
          )}
        </Card>

        <Card className="rounded-2xl border bg-card p-4 shadow-xs">
          <p className="text-xs font-semibold text-muted-foreground">
            Previsão de Faturamento
          </p>
          <p className="mt-1 text-2xl font-extrabold text-primary">
            {formatCurrency(dayRevenue.predicted)}
          </p>
          <p className="mt-0.5 text-xs text-muted-foreground">
            Já recebido: {formatCurrency(dayRevenue.paid)}
          </p>
        </Card>
      </div>

      {/* Aviso de Dia Inteiro Bloqueado */}
      {fullDayBlock && (
        <div className="flex flex-col gap-3 rounded-2xl border border-coral/40 bg-coral-surface p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2.5 text-coral-text">
            <Lock className="size-5 shrink-0" />
            <div>
              <p className="text-sm font-bold">
                Dia inteiro bloqueado na vitrine pública
              </p>
              <p className="text-xs">
                Motivo: {fullDayBlock.reason || "Bloqueio manual"}
              </p>
            </div>
          </div>
          <Button
            size="sm"
            variant="outline"
            disabled={isTogglingBlock}
            onClick={() =>
              runToggleBlock({
                dateStr: selectedDateStr,
                isFullDay: true,
                blockIdToRemove: fullDayBlock.id,
              })
            }
            className="gap-1.5 bg-card"
          >
            <Unlock className="size-4" />
            <span>Desbloquear Dia</span>
          </Button>
        </div>
      )}

      {/* Linha do Tempo */}
      <div className="space-y-2.5">
        {gridSlots.map((slotTime) => {
          const slotMin = timeToMinutes(slotTime);
          const stepMin = Math.max(15, config.slotIntervalMinutes || 30);

          const isLunch =
            Boolean(config.lunchStart && config.lunchEnd) &&
            slotMin >= timeToMinutes(config.lunchStart!) &&
            slotMin < timeToMinutes(config.lunchEnd!);

          const matchingBlocks = blockedSlots.filter(
            (blk) =>
              !blk.isFullDay &&
              blk.startTimeStr &&
              blk.endTimeStr &&
              slotMin < timeToMinutes(blk.endTimeStr) &&
              slotMin + stepMin > timeToMinutes(blk.startTimeStr),
          );

          const bookingsStartingHere = bookings.filter(
            (b) => b.startTimeStr === slotTime,
          );

          const activeOverlappingCount = activeDayBookings.filter((b) => {
            const bStart = timeToMinutes(b.startTimeStr);
            const bEnd = bStart + b.totalDurationMinutes;
            return slotMin >= bStart && slotMin < bEnd;
          }).length;

          const activeStartingHere = bookingsStartingHere.filter(
            (b) => b.status !== "cancelado",
          );
          const isSharedSlot =
            activeStartingHere.length > 1 ||
            (bookingsStartingHere.length > 0 && activeOverlappingCount > 1);

          return (
            <div
              key={slotTime}
              className="flex flex-col gap-2 rounded-2xl border bg-card p-3.5 shadow-xs sm:flex-row sm:items-stretch sm:gap-4"
            >
              <div className="flex items-center justify-between sm:w-24 sm:shrink-0 sm:flex-col sm:items-start sm:justify-start sm:border-r sm:pr-3">
                <span className="inline-flex items-center gap-1.5 text-sm font-extrabold text-foreground">
                  <Clock className="size-3.5 text-primary" />
                  {slotTime}
                </span>
                {isSharedSlot && (
                  <Badge
                    variant="outline"
                    className="mt-1 border-amber/50 bg-amber-surface text-amber-text gap-1 text-[10px] font-bold"
                  >
                    <Users className="size-3" />
                    Encaixe
                  </Badge>
                )}
              </div>

              <div className="flex-1 space-y-2.5">
                {isSharedSlot && (
                  <div className="flex items-center gap-2 rounded-xl border border-amber/40 bg-amber-surface/70 px-3 py-1.5 text-xs font-semibold text-amber-text">
                    <Users className="size-4 shrink-0" />
                    <span>
                      Horário Compartilhado / Encaixe ({activeOverlappingCount}{" "}
                      atendimentos simultâneos)
                    </span>
                  </div>
                )}

                {bookingsStartingHere.length > 0 && (
                  <div
                    className={cn(
                      "grid gap-2.5",
                      bookingsStartingHere.length > 1
                        ? "grid-cols-1 lg:grid-cols-2"
                        : "grid-cols-1",
                    )}
                  >
                    {bookingsStartingHere.map((booking) => {
                      const confirmMsg = `Olá ${booking.customerName}! Confirmando seu horário no *${studioName}* dia ${formatDateBr(booking.dateStr)} às ${booking.startTimeStr} (${booking.servicesSummary}). Te esperamos!`;
                      const reminderMsg = `Olá ${booking.customerName}! Passando para lembrar do seu atendimento hoje/em breve no *${studioName}* às ${booking.startTimeStr}. Qualquer imprevisto nos avise!`;

                      return (
                        <div
                          key={booking.id}
                          className={cn(
                            "space-y-3 rounded-xl border p-3.5",
                            booking.status === "cancelado"
                              ? "border-coral/30 bg-coral-surface/30 opacity-75"
                              : booking.status === "pendente"
                                ? "border-amber/40 bg-amber-surface/25"
                                : "border-sage-soft/60 bg-sage-surface/30",
                          )}
                        >
                          <div className="flex flex-wrap items-start justify-between gap-2">
                            <div className="space-y-0.5">
                              <div className="flex flex-wrap items-center gap-1.5">
                                <BookingStatusBadge status={booking.status} />
                                <Badge variant="secondary" className="text-[11px]">
                                  {booking.origin === "plataforma"
                                    ? "Via Plataforma"
                                    : "Manual"}
                                </Badge>
                                {booking.teamMember && (
                                  <Badge
                                    variant="outline"
                                    className="border-primary/40 text-[11px] text-primary"
                                  >
                                    com {booking.teamMember.name}
                                  </Badge>
                                )}
                                {booking.paymentStatus === "pago" && (
                                  <Badge className="bg-primary text-primary-foreground text-[11px]">
                                    Pago •{" "}
                                    {booking.paymentMethod
                                      ? PAYMENT_METHOD_LABELS[booking.paymentMethod]
                                      : "Recebido"}
                                  </Badge>
                                )}
                                {booking.depositAmountInCents > 0 &&
                                  booking.status !== "cancelado" && (
                                    <Badge
                                      variant="outline"
                                      className={cn(
                                        "text-[11px] font-bold",
                                        booking.depositPaid
                                          ? "border-primary/40 bg-sage-surface text-sage-text"
                                          : "border-amber/50 bg-amber-surface text-amber-text",
                                      )}
                                    >
                                      {booking.depositPaid
                                        ? `Sinal pago (${formatCurrency(booking.depositAmountInCents)})`
                                        : `Sinal pendente (${formatCurrency(booking.depositAmountInCents)})`}
                                    </Badge>
                                  )}
                                {booking.status === "cancelado" &&
                                  booking.depositAmountInCents > 0 &&
                                  booking.depositRefundEligible && (
                                    <Badge
                                      variant="outline"
                                      className="border-amber/50 bg-amber-surface text-[11px] font-bold text-amber-text"
                                    >
                                      Cancelado c/ +24h • Devolução de sinal elegível
                                    </Badge>
                                  )}
                              </div>
                              <p className="pt-1 text-sm font-extrabold text-foreground">
                                {booking.customerName}
                              </p>
                              <p className="text-xs text-muted-foreground">
                                {formatWhatsappMask(booking.customerWhatsapp)} •{" "}
                                {booking.startTimeStr} às {booking.endTimeStr} (
                                {formatDuration(booking.totalDurationMinutes)})
                              </p>
                            </div>
                            <div className="text-right">
                              <p className="text-sm font-extrabold text-foreground">
                                {formatCurrency(booking.totalPriceInCents)}
                              </p>
                              {booking.depositAmountInCents > 0 && (
                                <p className="text-xs font-semibold text-amber-text">
                                  Sinal:{" "}
                                  {formatCurrency(booking.depositAmountInCents)}
                                </p>
                              )}
                            </div>
                          </div>

                          <p className="text-xs font-semibold text-foreground">
                            {booking.servicesSummary}
                          </p>
                          {booking.notes && (
                            <p className="text-xs italic text-muted-foreground">
                              Obs.: {booking.notes}
                            </p>
                          )}

                          {booking.status !== "cancelado" && (
                            <div className="flex flex-wrap gap-1.5 pt-1">
                              {booking.status === "pendente" && (
                                <Button
                                  size="sm"
                                  variant="outline"
                                  disabled={isUpdatingStatus}
                                  onClick={() =>
                                    runStatusUpdate({
                                      bookingId: booking.id,
                                      status: "confirmado",
                                    })
                                  }
                                  className="h-8 gap-1 border-sage/50 bg-sage-surface text-sage-text text-xs font-bold"
                                >
                                  <Check className="size-3.5" />
                                  <span>Confirmar</span>
                                </Button>
                              )}

                              {booking.depositAmountInCents > 0 &&
                                booking.paymentStatus !== "pago" && (
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    disabled={isTogglingDeposit}
                                    onClick={() =>
                                      runToggleDeposit({
                                        bookingId: booking.id,
                                        depositPaid: !booking.depositPaid,
                                      })
                                    }
                                    className="h-8 gap-1 text-xs font-semibold"
                                  >
                                    <HandCoins className="size-3.5 text-primary" />
                                    <span>
                                      {booking.depositPaid
                                        ? "Desmarcar Sinal"
                                        : "Marcar Sinal Pago"}
                                    </span>
                                  </Button>
                                )}

                              <Button
                                asChild
                                size="sm"
                                variant="outline"
                                className="h-8 gap-1 text-xs"
                              >
                                <a
                                  href={buildWhatsappUrl(
                                    booking.customerWhatsapp,
                                    booking.status === "pendente"
                                      ? confirmMsg
                                      : reminderMsg,
                                  )}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                >
                                  <MessageCircle className="size-3.5 text-primary" />
                                  <span>
                                    {booking.status === "pendente"
                                      ? "WhatsApp Confirmar"
                                      : "Lembrete"}
                                  </span>
                                </a>
                              </Button>

                              {booking.status !== "concluido" && (
                                <Button
                                  size="sm"
                                  disabled={isUpdatingStatus}
                                  onClick={() => setPaymentModalBooking(booking)}
                                  className="h-8 gap-1 text-xs font-bold"
                                >
                                  <Check className="size-3.5" />
                                  <span>Concluir e Receber</span>
                                </Button>
                              )}

                              <Button
                                size="sm"
                                variant="ghost"
                                disabled={isUpdatingStatus}
                                onClick={() =>
                                  runStatusUpdate({
                                    bookingId: booking.id,
                                    status: "cancelado",
                                  })
                                }
                                className="h-8 gap-1 text-xs text-coral-text hover:bg-coral-surface"
                              >
                                <XCircle className="size-3.5" />
                                <span>Cancelar</span>
                              </Button>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}

                {matchingBlocks.length > 0 && (
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-coral/40 bg-coral-surface/70 px-3.5 py-2.5 text-xs text-coral-text">
                    <span className="flex items-center gap-1.5 font-bold">
                      <Lock className="size-3.5" />
                      Bloqueado ({matchingBlocks[0].startTimeStr}–
                      {matchingBlocks[0].endTimeStr}) •{" "}
                      {matchingBlocks[0].reason || "Bloqueio manual"}
                    </span>
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={isTogglingBlock}
                      onClick={() =>
                        runToggleBlock({
                          dateStr: selectedDateStr,
                          isFullDay: false,
                          blockIdToRemove: matchingBlocks[0].id,
                        })
                      }
                      className="h-7 gap-1 bg-card text-xs"
                    >
                      <Unlock className="size-3" />
                      <span>Desbloquear</span>
                    </Button>
                  </div>
                )}

                {bookingsStartingHere.length === 0 &&
                  matchingBlocks.length === 0 && (
                    <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-dashed bg-background/70 px-3.5 py-2.5">
                      {isLunch ? (
                        <span className="text-xs font-semibold text-muted-foreground">
                          Intervalo de almoço ({config.lunchStart} às{" "}
                          {config.lunchEnd})
                        </span>
                      ) : activeOverlappingCount > 0 ? (
                        <span className="text-xs font-medium text-muted-foreground">
                          Em atendimento ({activeOverlappingCount} cliente em
                          andamento)
                        </span>
                      ) : (
                        <span className="text-xs font-semibold text-sage-text">
                          Horário livre na vitrine
                        </span>
                      )}

                      <div className="flex items-center gap-1.5">
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => openManualModalAt(slotTime)}
                          className="h-7 gap-1 text-xs font-semibold text-primary"
                        >
                          <Plus className="size-3.5" />
                          <span>Agendar</span>
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          disabled={isTogglingBlock}
                          onClick={() => handleQuickSlotBlock(slotTime)}
                          className="h-7 gap-1 text-xs text-coral-text hover:bg-coral-surface"
                        >
                          <Lock className="size-3.5" />
                          <span>Bloquear Horário</span>
                        </Button>
                      </div>
                    </div>
                  )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Modal Calendário */}
      <Dialog open={isCalendarOpen} onOpenChange={setIsCalendarOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Escolher Data da Agenda</DialogTitle>
          </DialogHeader>
          <div className="flex justify-center">
            <Calendar
              mode="single"
              locale={ptBR}
              selected={new Date(`${selectedDateStr}T12:00:00-03:00`)}
              onSelect={(date) => {
                if (date) {
                  const y = date.getFullYear();
                  const m = String(date.getMonth() + 1).padStart(2, "0");
                  const d = String(date.getDate()).padStart(2, "0");
                  onChangeDate(`${y}-${m}-${d}`);
                  setIsCalendarOpen(false);
                }
              }}
            />
          </div>
        </DialogContent>
      </Dialog>

      {/* Modal Novo Agendamento Manual */}
      <Dialog open={isManualModalOpen} onOpenChange={setIsManualModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Novo Agendamento Manual</DialogTitle>
            <DialogDescription>
              Para o dia {formatDateBr(selectedDateStr)}. Você pode lançar em
              qualquer horário, inclusive como encaixe.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={submitManualBooking} className="space-y-4">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="manualName">Nome do Cliente</Label>
                <Input
                  id="manualName"
                  required
                  value={manualName}
                  onChange={(e) => setManualName(e.target.value)}
                  placeholder="Nome completo"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="manualWhatsapp">WhatsApp</Label>
                <Input
                  id="manualWhatsapp"
                  required
                  inputMode="tel"
                  value={manualWhatsapp}
                  onChange={(e) =>
                    setManualWhatsapp(formatWhatsappMask(e.target.value))
                  }
                  placeholder="(11) 99999-9999"
                />
              </div>
            </div>

            {teamMembers.length > 0 && (
              <div className="space-y-1.5">
                <Label htmlFor="manualMember">Profissional</Label>
                <select
                  id="manualMember"
                  value={manualMemberId}
                  onChange={(e) => {
                    setManualMemberId(e.target.value);
                    setConfirmOverbook(false);
                  }}
                  className="border-input bg-card focus-visible:border-ring focus-visible:ring-ring/50 h-9 w-full rounded-md border px-3 text-sm outline-none focus-visible:ring-[3px]"
                >
                  {teamMembers.map((member) => (
                    <option key={member.id} value={member.id}>
                      {member.name}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="space-y-1.5">
              <Label htmlFor="manualTime">Horário de Início</Label>
              <Input
                id="manualTime"
                type="time"
                required
                value={manualTime}
                onChange={(e) => {
                  setManualTime(e.target.value);
                  setConfirmOverbook(false);
                }}
              />
            </div>

            <div className="space-y-2">
              <Label>Serviços</Label>
              <div className="max-h-40 space-y-1.5 overflow-y-auto rounded-xl border p-2.5">
                {services.map((srv) => {
                  const checked = manualServiceIds.includes(srv.id);
                  return (
                    <label
                      key={srv.id}
                      className="flex cursor-pointer items-center justify-between gap-2 rounded-lg p-1.5 text-sm hover:bg-secondary/60"
                    >
                      <span className="flex items-center gap-2">
                        <Checkbox
                          checked={checked}
                          onCheckedChange={() =>
                            setManualServiceIds((prev) =>
                              prev.includes(srv.id)
                                ? prev.filter((id) => id !== srv.id)
                                : [...prev, srv.id],
                            )
                          }
                        />
                        <span className="font-medium">{srv.name}</span>
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {formatDuration(srv.durationMinutes)} •{" "}
                        {formatCurrency(srv.priceInCents)}
                      </span>
                    </label>
                  );
                })}
              </div>
            </div>

            {hasManualConflict && (
              <div className="space-y-2.5 rounded-xl border border-amber/50 bg-amber-surface p-3.5 text-amber-text">
                <div className="flex items-start gap-2 text-xs font-bold">
                  <AlertTriangle className="mt-0.5 size-4 shrink-0" />
                  <span>
                    Atenção: já existe um atendimento neste horário. Deseja
                    manter como encaixe?
                  </span>
                </div>
                <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold">
                  <Checkbox
                    checked={confirmOverbook}
                    onCheckedChange={setConfirmOverbook}
                  />
                  <span>Sim, confirmar como horário compartilhado / encaixe</span>
                </label>
              </div>
            )}

            <div className="space-y-1.5">
              <Label htmlFor="manualNotes">Observações (opcional)</Label>
              <Textarea
                id="manualNotes"
                value={manualNotes}
                onChange={(e) => setManualNotes(e.target.value)}
                placeholder="Ex.: cliente solicitou encaixe"
              />
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsManualModalOpen(false)}
              >
                Cancelar
              </Button>
              <Button
                type="submit"
                disabled={
                  isSavingManual ||
                  manualServiceIds.length === 0 ||
                  (hasManualConflict && !confirmOverbook)
                }
                className="font-bold"
              >
                {isSavingManual ? "Salvando..." : "Confirmar Agendamento"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Modal Bloqueio Manual */}
      <Dialog open={isBlockModalOpen} onOpenChange={setIsBlockModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Bloquear Agenda</DialogTitle>
            <DialogDescription>
              Feche um horário específico ou o dia inteiro ({formatDateBr(selectedDateStr)}) na vitrine pública.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border p-3 text-sm font-semibold">
              <Checkbox
                checked={blockFullDay}
                onCheckedChange={setBlockFullDay}
              />
              <span>Bloquear o dia inteiro ({formatDateBr(selectedDateStr)})</span>
            </label>

            {!blockFullDay && (
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label htmlFor="blockStart">Início</Label>
                  <Input
                    id="blockStart"
                    type="time"
                    value={blockStart}
                    onChange={(e) => setBlockStart(e.target.value)}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="blockEnd">Término</Label>
                  <Input
                    id="blockEnd"
                    type="time"
                    value={blockEnd}
                    onChange={(e) => setBlockEnd(e.target.value)}
                  />
                </div>
              </div>
            )}

            <div className="space-y-1.5">
              <Label htmlFor="blockReason">Motivo (interno)</Label>
              <Input
                id="blockReason"
                value={blockReason}
                onChange={(e) => setBlockReason(e.target.value)}
                placeholder="Ex.: Compromisso pessoal, agenda cheia"
              />
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsBlockModalOpen(false)}
              >
                Cancelar
              </Button>
              <Button
                type="button"
                disabled={isTogglingBlock}
                onClick={() =>
                  runToggleBlock({
                    dateStr: selectedDateStr,
                    isFullDay: blockFullDay,
                    startTimeStr: blockFullDay ? undefined : blockStart,
                    endTimeStr: blockFullDay ? undefined : blockEnd,
                    reason: blockReason,
                  })
                }
                className="bg-destructive text-destructive-foreground hover:bg-destructive/90 font-bold"
              >
                Confirmar Bloqueio
              </Button>
            </DialogFooter>
          </div>
        </DialogContent>
      </Dialog>

      {/* Modal Concluir & Receber */}
      <Dialog
        open={Boolean(paymentModalBooking)}
        onOpenChange={(open) => !open && setPaymentModalBooking(null)}
      >
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Concluir e Registrar Pagamento</DialogTitle>
            <DialogDescription>
              {paymentModalBooking?.customerName} •{" "}
              {paymentModalBooking
                ? formatCurrency(paymentModalBooking.totalPriceInCents)
                : ""}
            </DialogDescription>
          </DialogHeader>
          <div className="grid grid-cols-1 gap-2.5">
            {(["pix", "dinheiro", "cartao"] as const).map((method) => (
              <Button
                key={method}
                size="lg"
                variant="outline"
                disabled={isUpdatingStatus}
                onClick={() =>
                  paymentModalBooking &&
                  runStatusUpdate({
                    bookingId: paymentModalBooking.id,
                    status: "concluido",
                    paymentMethod: method,
                  })
                }
                className="h-12 justify-between rounded-xl font-bold hover:border-primary hover:bg-sage-surface"
              >
                <span>Pago via {PAYMENT_METHOD_LABELS[method]}</span>
                <Check className="size-4 text-primary" />
              </Button>
            ))}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
