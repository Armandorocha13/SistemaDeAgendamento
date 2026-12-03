import { notFound } from "next/navigation";
import {
  getPublicProfessionalById,
  toBookingProfessional,
} from "@/data/public";
import { BookingWizard } from "@/components/booking/booking-wizard";

export const dynamic = "force-dynamic";

export default async function EspacoPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const professional = await getPublicProfessionalById(id);

  if (!professional) {
    notFound();
  }

  return <BookingWizard professional={toBookingProfessional(professional)} />;
}
