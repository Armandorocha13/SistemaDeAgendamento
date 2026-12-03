import { redirect } from "next/navigation";
import {
  getCustomerBookingForReschedule,
  getPublicProfessionalById,
  toBookingProfessional,
} from "@/data/public";
import { normalizeWhatsapp } from "@/lib/format";
import { RescheduleWizard } from "@/components/bookings/reschedule-wizard";

export const dynamic = "force-dynamic";

export default async function RemarcarPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ whatsapp?: string }>;
}) {
  const [{ id }, { whatsapp }] = await Promise.all([params, searchParams]);
  const normalizedWhatsapp = whatsapp ? normalizeWhatsapp(whatsapp) : "";
  const myBookingsHref = normalizedWhatsapp
    ? `/meus-horarios?whatsapp=${normalizedWhatsapp}`
    : "/meus-horarios";

  if (normalizedWhatsapp.length < 10) {
    redirect(myBookingsHref);
  }

  const booking = await getCustomerBookingForReschedule(id, normalizedWhatsapp);
  const professional = booking
    ? await getPublicProfessionalById(booking.profileId)
    : null;

  if (!booking || !professional) {
    redirect(myBookingsHref);
  }

  return (
    <RescheduleWizard
      booking={booking}
      professional={toBookingProfessional(professional)}
      myBookingsHref={myBookingsHref}
    />
  );
}
