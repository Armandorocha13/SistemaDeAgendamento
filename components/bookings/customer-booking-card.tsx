"use client";

import { useState } from "react";
import Link from "next/link";
import { useAction } from "next-safe-action/hooks";
import {
  AlertTriangle,
  CalendarClock,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  MapPin,
  MessageCircle,
  QrCode,
  ShieldCheck,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { cancelCustomerBookingAction } from "@/actions/public-booking";
import {
  canCancelBookingOnline,
  canRescheduleBookingOnline,
  getOnlineCancelBlockedMessage,
} from "@/lib/cancellation-policy";
import { buildWhatsappUrl, formatCurrency, formatDateLong } from "@/lib/format";
import type { PixKeyType } from "@/lib/pix";
import { PixQrCodeCard } from "@/components/shared/pix-qr-code-card";
import { BookingStatusBadge } from "@/components/shared/status-badge";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export interface CustomerBookingView {
  id: string;
  accessToken: string;
  dateStr: string;
  startTimeStr: string;
  endTimeStr: string;
  startTime: Date | string;
  servicesSummary: string;
  totalPriceInCents: number;
  status: string;
  customerName: string;
  depositAmountInCents: number;
  depositPaid?: boolean;
  depositRefundEligible?: boolean | null;
  teamMember: { name: string } | null;
  profile: {
    studioName: string;
    fullName?: string;
    whatsapp: string;
    address: string;
    neighborhood: string;
    city: string;
    pixKey?: string | null;
    pixKeyType?: PixKeyType | null;
    pixHolderName?: string | null;
    depositNote?: string | null;
  };
}

const CANCELLABLE_STATUSES = ["pendente", "confirmado"];

export function CustomerBookingCard({
  booking,
  onChanged,
  defaultShowPixQr = false,
}: {
  booking: CustomerBookingView;
  onChanged: () => void;
  defaultShowPixQr?: boolean;
}) {
  const canChange = CANCELLABLE_STATUSES.includes(booking.status);
  const canCancelOnline = canChange && canCancelBookingOnline(booking.startTime);
  const canRescheduleOnline =
    canChange &&
    canRescheduleBookingOnline(booking.startTime, booking.depositAmountInCents);
  const isBlockedBy24h = canChange && !canCancelOnline;

  const hasDeposit = booking.depositAmountInCents > 0;
  const canPayDepositViaQr =
    canChange && hasDeposit && !booking.depositPaid && Boolean(booking.profile.pixKey);

  const [showPixQr, setShowPixQr] = useState(defaultShowPixQr);

  const dateLabel = formatDateLong(booking.dateStr);
  const fullAddress = [
    booking.profile.address,
    booking.profile.neighborhood,
    booking.profile.city,
  ]
    .filter(Boolean)
    .join(", ");

  const { execute: cancelBooking, isExecuting: isCancelling } = useAction(
    cancelCustomerBookingAction,
    {
      onSuccess: () => {
        toast.success("Seu horário foi cancelado.");
        onChanged();
      },
      onError: ({ error }) => {
        toast.error(
          error.validationErrors?._errors?.[0] ||
            error.serverError ||
            "Não foi possível cancelar este horário. Tente novamente.",
        );
      },
    },
  );

  const defaultWhatsappText = isBlockedBy24h
    ? `Olá, ${booking.profile.studioName}! Sou ${booking.customerName} e tenho horário marcado em ${dateLabel}, às ${booking.startTimeStr} (faltam menos de 24h). Preciso falar sobre o meu agendamento.`
    : `Olá, ${booking.profile.studioName}! Sou ${booking.customerName} e tenho horário marcado em ${dateLabel}, às ${booking.startTimeStr}.`;

  const refundWhatsappText = `Olá, ${booking.profile.studioName}! Sou ${booking.customerName}. Cancelei meu horário de ${dateLabel} (${booking.startTimeStr}) com mais de 24h de antecedência e gostaria de combinar a devolução do sinal de ${formatCurrency(booking.depositAmountInCents)}.`;

  return (
    <Card className="gap-4 rounded-2xl p-5 shadow-xs">
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-1">
          <p className="text-xl font-extrabold text-foreground">{dateLabel}</p>
          <p className="flex items-center gap-1.5 text-lg font-bold text-foreground">
            <Clock className="size-5 text-primary" />
            {booking.startTimeStr} às {booking.endTimeStr}
          </p>
        </div>
        <BookingStatusBadge status={booking.status} />
      </div>

      <div className="space-y-1.5 border-t pt-4">
        <p className="text-base font-bold text-foreground">
          {booking.profile.studioName}
        </p>
        <p className="text-base text-foreground">
          {booking.servicesSummary}
          {booking.teamMember ? ` • com ${booking.teamMember.name}` : ""}
        </p>
        <p className="flex items-start gap-1.5 text-sm text-muted-foreground">
          <MapPin className="mt-0.5 size-4 shrink-0 text-primary" />
          <span>{fullAddress}</span>
        </p>
        <p className="text-base font-extrabold text-foreground">
          {formatCurrency(booking.totalPriceInCents)}
        </p>
        {hasDeposit && (
          <div className="pt-1">
            {booking.depositPaid ? (
              <p className="inline-flex items-center gap-1.5 rounded-lg bg-sage-surface px-2.5 py-1 text-xs font-bold text-sage-text">
                <CheckCircle2 className="size-3.5 text-primary" />
                <span>
                  Sinal confirmado:{" "}
                  {formatCurrency(booking.depositAmountInCents)}
                </span>
              </p>
            ) : (
              <p className="text-sm font-semibold text-amber-text">
                Sinal combinado: {formatCurrency(booking.depositAmountInCents)}
              </p>
            )}
          </div>
        )}
      </div>

      {canPayDepositViaQr && booking.profile.pixKey && (
        <div className="space-y-3">
          <Button
            type="button"
            variant="outline"
            onClick={() => setShowPixQr((prev) => !prev)}
            className="h-11 w-full justify-between rounded-xl border-primary/30 bg-sage-surface/40 text-sm font-bold text-foreground"
          >
            <span className="flex items-center gap-2">
              <QrCode className="size-4 text-primary" />
              <span>
                {showPixQr
                  ? "Ocultar QR Code Pix do sinal"
                  : `Pagar sinal por QR Code Pix (${formatCurrency(booking.depositAmountInCents)})`}
              </span>
            </span>
            {showPixQr ? (
              <ChevronUp className="size-4" />
            ) : (
              <ChevronDown className="size-4" />
            )}
          </Button>

          {showPixQr && (
            <PixQrCodeCard
              pixKey={booking.profile.pixKey}
              pixKeyType={booking.profile.pixKeyType}
              holderName={
                booking.profile.pixHolderName ||
                booking.profile.fullName ||
                booking.profile.studioName
              }
              city={booking.profile.city}
              amountInCents={booking.depositAmountInCents}
              referenceId={booking.id}
              depositNote={booking.profile.depositNote}
              compact
            />
          )}
        </div>
      )}

      {booking.status === "cancelado" &&
        hasDeposit &&
        booking.depositRefundEligible && (
          <div className="space-y-3 rounded-xl border border-primary/30 bg-sage-surface/50 p-3.5 text-sm text-foreground">
            <p className="flex items-start gap-2 font-medium">
              <ShieldCheck className="mt-0.5 size-4 shrink-0 text-primary" />
              <span>
                Horário cancelado com pelo menos{" "}
                <strong>24 horas de antecedência</strong> — dentro do prazo para
                devolução integral do sinal, caso você já tenha efetuado o Pix.
              </span>
            </p>
            <Button
              asChild
              variant="outline"
              size="sm"
              className="h-10 w-full gap-2 rounded-xl bg-card font-bold"
            >
              <a
                href={buildWhatsappUrl(
                  booking.profile.whatsapp,
                  refundWhatsappText,
                )}
                target="_blank"
                rel="noopener noreferrer"
              >
                <MessageCircle className="size-4 text-primary" />
                <span>Solicitar devolução do sinal no WhatsApp</span>
              </a>
            </Button>
          </div>
        )}

      {isBlockedBy24h && (
        <div className="flex items-start gap-2.5 rounded-xl border border-amber/40 bg-amber-surface p-3.5 text-xs font-medium text-amber-text">
          <AlertTriangle className="mt-0.5 size-4 shrink-0" />
          <span>{getOnlineCancelBlockedMessage(booking.depositAmountInCents)}</span>
        </div>
      )}

      <div
        className={
          canCancelOnline || canRescheduleOnline
            ? "grid grid-cols-1 gap-2.5 sm:grid-cols-3"
            : "grid grid-cols-1 gap-2.5"
        }
      >
        <Button
          asChild
          variant={isBlockedBy24h ? "default" : "outline"}
          size="lg"
          className="h-12 rounded-xl text-base font-semibold"
        >
          <a
            href={buildWhatsappUrl(
              booking.profile.whatsapp,
              defaultWhatsappText,
            )}
            target="_blank"
            rel="noopener noreferrer"
          >
            <MessageCircle
              className={
                isBlockedBy24h ? "size-5" : "size-5 text-primary"
              }
            />
            <span>
              {isBlockedBy24h
                ? "Falar com o profissional no WhatsApp"
                : "Falar no WhatsApp"}
            </span>
          </a>
        </Button>

        {canRescheduleOnline && (
          <Button asChild size="lg" className="h-12 rounded-xl text-base font-bold">
            <Link href={`/meus-horarios/${booking.accessToken}/remarcar`}>
              <CalendarClock className="size-5" />
              <span>Trocar horário</span>
            </Link>
          </Button>
        )}

        {canCancelOnline && (
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button
                variant="outline"
                size="lg"
                disabled={isCancelling}
                className="h-12 rounded-xl border-coral/40 text-base font-semibold text-coral-text hover:bg-coral-surface hover:text-coral-text"
              >
                <XCircle className="size-5" />
                <span>Cancelar horário</span>
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle className="text-xl">
                  Quer mesmo cancelar?
                </AlertDialogTitle>
                <AlertDialogDescription className="space-y-2 text-base">
                  <span className="block">
                    Seu horário em <strong>{booking.profile.studioName}</strong>{" "}
                    ({dateLabel}, às {booking.startTimeStr}) será liberado para
                    outra pessoa.
                  </span>
                  {hasDeposit && (
                    <span className="block font-medium text-foreground">
                      Como faltam pelo menos 24 horas para o procedimento, você
                      está dentro do prazo para devolução integral do sinal caso
                      já tenha pago o Pix.
                    </span>
                  )}
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel className="h-12 text-base">
                  Não, manter horário
                </AlertDialogCancel>
                <AlertDialogAction
                  onClick={() =>
                    cancelBooking({ accessToken: booking.accessToken })
                  }
                  className="h-12 bg-destructive text-base text-destructive-foreground hover:bg-destructive/90"
                >
                  Sim, cancelar
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        )}
      </div>
    </Card>
  );
}
