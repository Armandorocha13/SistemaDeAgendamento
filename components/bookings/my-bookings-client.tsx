"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAction } from "next-safe-action/hooks";
import {
  CalendarClock,
  CalendarDays,
  Clock,
  MapPin,
  MessageCircle,
  Search,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { cancelCustomerBookingAction } from "@/actions/public-booking";
import {
  buildWhatsappUrl,
  formatCurrency,
  formatDateLong,
  formatWhatsappMask,
  normalizeWhatsapp,
} from "@/lib/format";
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
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface CustomerBookingItem {
  id: string;
  dateStr: string;
  startTimeStr: string;
  endTimeStr: string;
  servicesSummary: string;
  totalPriceInCents: number;
  status: string;
  customerName: string;
  customerWhatsapp: string;
  depositAmountInCents: number;
  teamMember: { name: string } | null;
  profile: {
    id: string;
    studioName: string;
    fullName: string;
    category: string;
    whatsapp: string;
    address: string;
    neighborhood: string;
    city: string;
  };
}

const CANCELLABLE_STATUSES = ["pendente", "confirmado"];

export function MyBookingsClient({
  initialWhatsapp,
  initialBookings,
}: {
  initialWhatsapp: string;
  initialBookings: CustomerBookingItem[];
}) {
  const router = useRouter();
  const [phoneInput, setPhoneInput] = useState(
    initialWhatsapp ? formatWhatsappMask(initialWhatsapp) : "",
  );

  const { execute: cancelBooking, isExecuting: isCancelling } = useAction(
    cancelCustomerBookingAction,
    {
      onSuccess: () => {
        toast.success("Seu horário foi cancelado.");
        router.refresh();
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

  function handleSearch(event: React.FormEvent) {
    event.preventDefault();
    const cleanWhatsapp = normalizeWhatsapp(phoneInput);
    if (cleanWhatsapp.length < 10) {
      toast.error("Digite seu WhatsApp completo, com DDD.");
      return;
    }
    router.push(`/meus-horarios?whatsapp=${encodeURIComponent(cleanWhatsapp)}`);
  }

  return (
    <div className="mx-auto max-w-2xl space-y-8">
      <section className="space-y-5 pt-2 sm:pt-6">
        <div className="space-y-2">
          <p className="flex items-center gap-2 text-base font-bold text-primary">
            <CalendarDays className="size-5" />
            Meus Horários
          </p>
          <h1 className="text-3xl leading-tight font-extrabold tracking-tight text-foreground sm:text-4xl">
            Digite o número do seu WhatsApp para ver seus horários marcados
          </h1>
          <p className="text-base text-muted-foreground">
            Use o mesmo número que você colocou na hora de agendar. Não precisa
            de senha.
          </p>
        </div>

        <form onSubmit={handleSearch} className="space-y-3">
          <Label htmlFor="lookupWhatsapp" className="sr-only">
            Seu WhatsApp com DDD
          </Label>
          <Input
            id="lookupWhatsapp"
            type="tel"
            inputMode="tel"
            autoComplete="tel-national"
            value={phoneInput}
            onChange={(e) => setPhoneInput(formatWhatsappMask(e.target.value))}
            placeholder="(11) 99999-9999"
            className="h-16 rounded-2xl border-2 bg-card text-center text-2xl font-bold tracking-wide md:text-2xl"
          />
          <Button
            type="submit"
            size="lg"
            className="h-14 w-full gap-2 rounded-xl text-lg font-bold"
          >
            <Search className="size-5" />
            <span>Ver meus horários</span>
          </Button>
        </form>
      </section>

      {initialWhatsapp && (
        <section className="space-y-4">
          <h2 className="text-lg font-bold text-foreground">
            {initialBookings.length === 0
              ? "Nenhum horário marcado"
              : initialBookings.length === 1
                ? "Você tem 1 horário marcado"
                : `Você tem ${initialBookings.length} horários marcados`}
          </h2>

          {initialBookings.length === 0 ? (
            <Card className="border-dashed py-10 text-center">
              <CardContent className="space-y-3">
                <p className="text-base text-muted-foreground">
                  Não achamos horários futuros para{" "}
                  <strong className="text-foreground">
                    {formatWhatsappMask(initialWhatsapp)}
                  </strong>
                  . Confira se é o mesmo número usado no agendamento.
                </p>
                <Button asChild size="lg" className="h-12 rounded-xl font-bold">
                  <Link href="/">Agendar um horário</Link>
                </Button>
              </CardContent>
            </Card>
          ) : (
            <ul className="space-y-4">
              {initialBookings.map((booking) => (
                <li key={booking.id}>
                  <CustomerBookingCard
                    booking={booking}
                    isCancelling={isCancelling}
                    onCancel={() =>
                      cancelBooking({
                        bookingId: booking.id,
                        customerWhatsapp: booking.customerWhatsapp,
                      })
                    }
                  />
                </li>
              ))}
            </ul>
          )}
        </section>
      )}
    </div>
  );
}

function CustomerBookingCard({
  booking,
  isCancelling,
  onCancel,
}: {
  booking: CustomerBookingItem;
  isCancelling: boolean;
  onCancel: () => void;
}) {
  const canCancel = CANCELLABLE_STATUSES.includes(booking.status);
  const dateLabel = formatDateLong(booking.dateStr);
  const fullAddress = [
    booking.profile.address,
    booking.profile.neighborhood,
    booking.profile.city,
  ]
    .filter(Boolean)
    .join(", ");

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

        {canCancel && (
          <Button
            asChild
            size="lg"
            className="h-12 rounded-xl text-base font-bold"
          >
            <Link
              href={`/meus-horarios/remarcar/${booking.id}?whatsapp=${booking.customerWhatsapp}`}
            >
              <CalendarClock className="size-5" />
              <span>Trocar horário</span>
            </Link>
          </Button>
        )}

        {canCancel && (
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
                  onClick={onCancel}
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
