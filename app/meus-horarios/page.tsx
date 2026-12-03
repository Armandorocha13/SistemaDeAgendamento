import { getCustomerBookingsByWhatsapp } from "@/data/public";
import { normalizeWhatsapp } from "@/lib/format";
import { MyBookingsClient } from "@/components/bookings/my-bookings-client";

export const dynamic = "force-dynamic";

export default async function MeusHorariosPage({
  searchParams,
}: {
  searchParams: Promise<{ whatsapp?: string }>;
}) {
  const { whatsapp } = await searchParams;
  const normalized = whatsapp ? normalizeWhatsapp(whatsapp) : "";
  const bookings =
    normalized.length >= 10
      ? await getCustomerBookingsByWhatsapp(normalized)
      : [];

  return (
    <MyBookingsClient
      initialWhatsapp={normalized}
      initialBookings={bookings}
    />
  );
}
