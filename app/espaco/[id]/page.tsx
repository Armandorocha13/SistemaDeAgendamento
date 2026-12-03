import { notFound } from "next/navigation";
import { getPublicProfessionalById } from "@/data/public";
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

  return (
    <BookingWizard
      professional={{
        id: professional.id,
        studioName: professional.studioName,
        fullName: professional.fullName,
        category: professional.category,
        bio: professional.bio,
        avatarUrl: professional.avatarUrl,
        whatsapp: professional.whatsapp,
        address: professional.address,
        neighborhood: professional.neighborhood,
        city: professional.city,
        autoBlockEnabled: professional.autoBlockEnabled,
        workingDays: professional.workingDays,
        openTime: professional.openTime,
        closeTime: professional.closeTime,
        lunchStart: professional.lunchStart,
        lunchEnd: professional.lunchEnd,
        services: professional.services,
        blockedDates: professional.blockedSlots.map((b) => b.dateStr),
        pixKey: professional.depositEnabled ? professional.pixKey : null,
        depositEnabled: professional.depositEnabled,
        depositType: professional.depositType,
        depositValue: professional.depositValue,
        depositNote: professional.depositNote,
      }}
    />
  );
}
