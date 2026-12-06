"use client";

import Link from "next/link";
import { useAction } from "next-safe-action/hooks";
import { CalendarClock, Clock, MapPin, MessageCircle, XCircle } from "lucide-react";
import { toast } from "sonner";
import { cancelCustomerBookingAction } from "@/actions/public-booking";
import { buildWhatsappUrl, formatCurrency, formatDateLong } from "@/lib/format";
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
  servicesSummary: string;
  totalPriceInCents: number;
  status: string;
  customerName: string;
  depositAmountInCents: number;
  teamMember: { name: string } | null;
  profile: {
    studioName: string;
    whatsapp: string;
    address: string;
    neighborhood: string;
    city: string;
  };
}

const CANCELLABLE_STATUSES = ["pendente", "confirmado"];

export function CustomerBookingCard({
  booking,
  onChanged,
}: {
  booking: CustomerBookingView;
  onChanged: () => void;
}) {
  const canChange = CANCELLABLE_STATUSES.includes(booking.status);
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
        {booking.depositAmountInCents > 0 && (
          <p className="text-sm font-semibold text-amber-text">
            Sinal combinado: {formatCurrency(booking.depositAmountInCents)}
          </p>
        )}
      </div>

      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
        <Button
          asChild
          variant="outline"
          size="lg"
          className="h-12 rounded-xl text-base font-semibold"
        >
          <a
            href={buildWhatsappUrl(
              booking.profile.whatsapp,
              `Olá, ${booking.profile.studioName}! Sou ${booking.customerName} e tenho horário marcado em ${dateLabel}, às ${booking.startTimeStr}.`,
            )}
            target="_blank"
            rel="noopener noreferrer"
          >
            <MessageCircle className="size-5 text-primary" />
            <span>Falar no WhatsApp</span>
          </a>
        </Button>

        {canChange && (
          <Button asChild size="lg" className="h-12 rounded-xl text-base font-bold">
            <Link href={`/meus-horarios/${booking.accessToken}/remarcar`}>
              <CalendarClock className="size-5" />
              <span>Trocar horário</span>
            </Link>
          </Button>
        )}

        {canChange && (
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
                <AlertDialogDescription className="text-base">
                  Seu horário em <strong>{booking.profile.studioName}</strong>{" "}
                  ({dateLabel}, às {booking.startTimeStr}) será liberado para
                  outra pessoa.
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
