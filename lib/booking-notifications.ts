import { formatDateBr } from "@/lib/format";
import { sendPushToProfile } from "@/lib/push-notifications";

interface NotifiableBooking {
  id: string;
  profileId: string;
  customerName: string;
  servicesSummary: string;
  dateStr: string;
  startTimeStr: string;
  teamMember?: { name: string } | null;
}

function shortDate(dateStr: string) {
  return formatDateBr(dateStr).slice(0, 5);
}

function agendaUrl(dateStr: string) {
  return `/painel?tab=agenda&date=${dateStr}`;
}

function firstName(fullName: string) {
  return fullName.trim().split(/\s+/)[0] ?? fullName;
}

async function notifySafely(profileId: string, payload: Parameters<typeof sendPushToProfile>[1]) {
  try {
    await sendPushToProfile(profileId, payload);
  } catch (error) {
    console.error("Falha ao avisar o profissional", error);
  }
}

export function notifyNewBooking(booking: NotifiableBooking) {
  const memberText = booking.teamMember ? ` com ${booking.teamMember.name}` : "";
  return notifySafely(booking.profileId, {
    title: "Novo agendamento 🎉",
    body: `${firstName(booking.customerName)} marcou ${booking.servicesSummary}${memberText} para ${shortDate(booking.dateStr)} às ${booking.startTimeStr}.`,
    url: agendaUrl(booking.dateStr),
    tag: `booking-${booking.id}`,
  });
}

export function notifyRescheduledBooking(
  booking: NotifiableBooking,
  previous: { dateStr: string; startTimeStr: string },
) {
  return notifySafely(booking.profileId, {
    title: "Horário remarcado",
    body: `${firstName(booking.customerName)} trocou ${shortDate(previous.dateStr)} às ${previous.startTimeStr} para ${shortDate(booking.dateStr)} às ${booking.startTimeStr}.`,
    url: agendaUrl(booking.dateStr),
    tag: `booking-${booking.id}`,
  });
}

export function notifyCanceledBooking(booking: NotifiableBooking) {
  return notifySafely(booking.profileId, {
    title: "Agendamento cancelado",
    body: `${firstName(booking.customerName)} cancelou ${booking.servicesSummary} de ${shortDate(booking.dateStr)} às ${booking.startTimeStr}. O horário voltou a ficar livre.`,
    url: agendaUrl(booking.dateStr),
    tag: `booking-${booking.id}`,
  });
}
