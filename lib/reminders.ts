import { formatDateLong } from "@/lib/format";

export function buildDayBeforeReminderMessage(params: {
  customerName: string;
  studioName: string;
  studioAddress: string;
  dateStr: string;
  startTimeStr: string;
  servicesSummary: string;
  myBookingsUrl: string;
}): string {
  const firstName = params.customerName.trim().split(/\s+/)[0] ?? "";
  return [
    `Olá, ${firstName}! Passando para lembrar do seu horário amanhã:`,
    "",
    `*${formatDateLong(params.dateStr)}, às ${params.startTimeStr}*`,
    `*Serviço:* ${params.servicesSummary}`,
    `*Local:* ${params.studioName}${params.studioAddress ? ` — ${params.studioAddress}` : ""}`,
    "",
    "Responda *OK* para confirmar.",
    `Se precisar trocar o horário: ${params.myBookingsUrl}`,
  ].join("\n");
}
