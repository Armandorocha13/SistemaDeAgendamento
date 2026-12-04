import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getCustomerBookingById } from "@/data/public";
import { readBookingAccessToken } from "@/lib/booking-access";
import { CustomerBookingDetail } from "@/components/bookings/customer-booking-detail";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Meu horário",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

export default async function MeuHorarioPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  const accessToken = token;
  const bookingId = readBookingAccessToken(accessToken);
  const booking = bookingId ? await getCustomerBookingById(bookingId) : null;

  if (!booking) {
    notFound();
  }

  return <CustomerBookingDetail booking={{ ...booking, accessToken }} />;
}
