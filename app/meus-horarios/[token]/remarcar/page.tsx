import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AlertTriangle, ArrowLeft, MessageCircle } from "lucide-react";
import {
  getCustomerBookingForReschedule,
  getPublicProfessionalById,
  toBookingProfessional,
} from "@/data/public";
import { readBookingAccessToken } from "@/lib/booking-access";
import {
  canRescheduleBookingOnline,
  ONLINE_RESCHEDULE_BLOCKED_WITH_DEPOSIT_MESSAGE,
} from "@/lib/cancellation-policy";
import { buildWhatsappUrl, formatDateLong } from "@/lib/format";
import { RescheduleWizard } from "@/components/bookings/reschedule-wizard";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Trocar horário",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

export default async function RemarcarPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  const accessToken = token;
  const bookingId = readBookingAccessToken(accessToken);
  const booking = bookingId
    ? await getCustomerBookingForReschedule(bookingId)
    : null;
  const professional = booking
    ? await getPublicProfessionalById(booking.profileId)
    : null;

  if (!booking || !professional) {
    notFound();
  }

  const myBookingsHref = `/meus-horarios/${accessToken}`;

  if (
    !canRescheduleBookingOnline(
      booking.startTime,
      booking.depositAmountInCents,
    )
  ) {
    const dateLabel = formatDateLong(booking.dateStr);
    const whatsappMessage = `Olá, ${professional.studioName}! Sou ${booking.customerName} e tenho horário marcado em ${dateLabel}, às ${booking.startTimeStr} (faltam menos de 24h). Gostaria de verificar se consigo remarcar.`;

    return (
      <div className="mx-auto max-w-xl space-y-5 pt-6">
        <Card className="space-y-4 rounded-2xl p-6 shadow-xs">
          <div className="flex items-start gap-3">
            <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-amber-surface text-amber-text">
              <AlertTriangle className="size-6" />
            </div>
            <div className="space-y-1">
              <h1 className="text-xl font-extrabold text-foreground">
                Prazo de 24h para troca online encerrado
              </h1>
              <p className="text-sm text-muted-foreground">
                {ONLINE_RESCHEDULE_BLOCKED_WITH_DEPOSIT_MESSAGE}
              </p>
            </div>
          </div>

          <Button
            asChild
            size="lg"
            className="h-12 w-full gap-2 rounded-xl text-base font-bold"
          >
            <a
              href={buildWhatsappUrl(professional.whatsapp, whatsappMessage)}
              target="_blank"
              rel="noopener noreferrer"
            >
              <MessageCircle className="size-5" />
              <span>Falar com {professional.studioName} no WhatsApp</span>
            </a>
          </Button>

          <Button asChild variant="ghost" className="h-11 w-full gap-2">
            <Link href={myBookingsHref}>
              <ArrowLeft className="size-4" />
              <span>Voltar para o meu horário</span>
            </Link>
          </Button>
        </Card>
      </div>
    );
  }

  return (
    <RescheduleWizard
      booking={booking}
      accessToken={accessToken}
      professional={toBookingProfessional(professional)}
      myBookingsHref={myBookingsHref}
    />
  );
}
