import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  getCustomerBookingForReschedule,
  getPublicProfessionalById,
  toBookingProfessional,
} from "@/data/public";
import { readBookingAccessToken } from "@/lib/booking-access";
import { RescheduleWizard } from "@/components/bookings/reschedule-wizard";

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

  return (
    <RescheduleWizard
      booking={booking}
      accessToken={accessToken}
      professional={toBookingProfessional(professional)}
      myBookingsHref={`/meus-horarios/${accessToken}`}
    />
  );
}
