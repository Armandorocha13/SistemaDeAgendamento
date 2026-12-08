"use client";

import { useState } from "react";
import Link from "next/link";
import {
  CalendarCheck,
  Check,
  CheckCircle2,
  Copy,
  MessageCircle,
} from "lucide-react";
import { toast } from "sonner";
import { useAppOrigin } from "@/hooks/use-app-origin";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  buildWhatsappUrl,
  formatCurrency,
  formatDateLong,
  formatDuration,
} from "@/lib/format";
import { BookingSummary } from "./booking-summary";
import { DepositNotice } from "./deposit-notice";
import { PixQrCodeCard } from "@/components/shared/pix-qr-code-card";
import {
  formatProfessionalAddress,
  type BookingProfessional,
  type ConfirmedBooking,
} from "./booking-types";

interface BookingSuccessProps {
  professional: BookingProfessional;
  booking: ConfirmedBooking;
}

export function BookingSuccess({ professional, booking }: BookingSuccessProps) {
  const [hasCopiedLink, setHasCopiedLink] = useState(false);
  const dateLabel = formatDateLong(booking.dateStr);
  const hasDeposit = booking.depositAmountInCents > 0;

  const origin = useAppOrigin();
  const myBookingPath = `/meus-horarios/${booking.accessToken}`;
  const myBookingUrl = `${origin}${myBookingPath}`;

  const whatsappMessage = [
    `Olá, ${professional.studioName}! Acabei de marcar um horário pelo Hora Certa.`,
    "",
    `*Nome:* ${booking.customerName}`,
    `*Serviço:* ${booking.servicesSummary}`,
    ...(booking.teamMemberName ? [`*Com:* ${booking.teamMemberName}`] : []),
    `*Dia:* ${dateLabel}`,
    `*Horário:* ${booking.startTimeStr} às ${booking.endTimeStr}`,
    `*Valor:* ${formatCurrency(booking.totalPriceInCents)}`,
    ...(hasDeposit
      ? [
          `*Sinal:* ${formatCurrency(booking.depositAmountInCents)} (vou enviar o comprovante do Pix)`,
        ]
      : []),
    ...(origin ? ["", `Acompanhar horário: ${myBookingUrl}`] : []),
  ].join("\n");

  async function copyMyBookingLink() {
    try {
      await navigator.clipboard.writeText(myBookingUrl);
      setHasCopiedLink(true);
      toast.success("Link copiado! Guarde-o para acompanhar seu horário em tempo real.");
      window.setTimeout(() => setHasCopiedLink(false), 3000);
    } catch {
      toast.error("Não deu para copiar. Toque em \"Acompanhar meu horário\" e salve a página.");
    }
  }

  return (
    <div className="mx-auto max-w-xl space-y-5 animate-in fade-in zoom-in-95">
      <div className="space-y-3 pt-4 text-center">
        <div className="mx-auto flex size-20 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-md">
          <CheckCircle2 className="size-11" />
        </div>
        <p className="mx-auto inline-flex rounded-full bg-sage-surface px-5 py-2 text-xl font-extrabold text-sage-text">
          Horário Reservado!
        </p>
        <p className="text-base text-muted-foreground">
          Seu horário já está na agenda de{" "}
          <strong className="text-foreground">{professional.studioName}</strong>.
        </p>
      </div>

      <Card className="rounded-2xl py-0 shadow-xs">
        <CardContent className="space-y-4 p-4 sm:p-5">
          <BookingSummary
            rows={[
              { label: "Local", value: professional.studioName },
              {
                label: "Endereço",
                value: formatProfessionalAddress(professional),
              },
              ...(booking.teamMemberName
                ? [{ label: "Profissional", value: booking.teamMemberName }]
                : []),
              { label: "Serviço", value: booking.servicesSummary },
              { label: "Dia", value: dateLabel },
              {
                label: "Horário",
                value: `${booking.startTimeStr} às ${booking.endTimeStr} (${formatDuration(booking.totalDurationMinutes)})`,
              },
              {
                label: "Valor total",
                value: formatCurrency(booking.totalPriceInCents),
                isHighlighted: true,
              },
            ]}
          />

          {hasDeposit &&
            (professional.pixKey ? (
              <PixQrCodeCard
                pixKey={professional.pixKey}
                pixKeyType={professional.pixKeyType}
                holderName={
                  professional.pixHolderName || professional.fullName
                }
                city={professional.city}
                amountInCents={booking.depositAmountInCents}
                referenceId={booking.bookingId}
                depositNote={professional.depositNote}
                title="Falta só o sinal via Pix para garantir seu horário"
              />
            ) : (
              <DepositNotice
                title="Falta só o sinal para garantir seu horário"
                depositAmountInCents={booking.depositAmountInCents}
                pixKey={professional.pixKey}
                depositNote={professional.depositNote}
              />
            ))}

          <Button
            asChild
            size="lg"
            className="h-14 w-full rounded-xl text-base font-bold"
          >
            <a
              href={buildWhatsappUrl(professional.whatsapp, whatsappMessage)}
              target="_blank"
              rel="noopener noreferrer"
            >
              <MessageCircle className="size-5" />
              <span>
                {hasDeposit
                  ? "Já paguei — enviar comprovante no WhatsApp"
                  : "Avisar o profissional no WhatsApp"}
              </span>
            </a>
          </Button>
        </CardContent>
      </Card>

      <Card className="rounded-2xl border-primary/30 bg-accent py-0 text-accent-foreground shadow-xs">
        <CardContent className="space-y-3 p-4 sm:p-5">
          <div className="flex items-start gap-3">
            <CalendarCheck className="mt-0.5 size-5 shrink-0 text-primary" />
            <div className="space-y-1">
              <p className="text-base font-extrabold text-foreground">
                Guarde seu link para acompanhar em tempo real
              </p>
              <p className="text-sm text-muted-foreground">
                Só quem tem este link vê o seu horário. Copie e guarde para
                acompanhar a confirmação, trocar ou cancelar quando precisar.
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row">
            <Input
              readOnly
              value={myBookingUrl || myBookingPath}
              aria-label="Seu link pessoal de acompanhamento"
              onClick={(event) => event.currentTarget.select()}
              className="h-11 bg-card font-mono text-xs text-foreground"
            />
            <Button
              type="button"
              variant="outline"
              onClick={copyMyBookingLink}
              className="h-11 shrink-0 gap-2 rounded-xl bg-card font-bold"
            >
              {hasCopiedLink ? (
                <>
                  <Check className="size-4 text-primary" />
                  <span>Copiado!</span>
                </>
              ) : (
                <>
                  <Copy className="size-4" />
                  <span>Copiar link</span>
                </>
              )}
            </Button>
          </div>

          <Button
            asChild
            variant="secondary"
            size="lg"
            className="h-12 w-full rounded-xl font-bold"
          >
            <Link href={myBookingPath}>Acompanhar meu horário agora</Link>
          </Button>
        </CardContent>
      </Card>

      <Button asChild variant="ghost" className="h-11 w-full text-base">
        <Link href="/">Voltar ao início</Link>
      </Button>
    </div>
  );
}
