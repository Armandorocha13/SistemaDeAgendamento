import { formatCurrency, formatDateTimeBr } from "@/lib/format";
import { getDaysRemaining, isProfileSubscriptionActive } from "@/lib/schedule-utils";

export const EXPIRING_SOON_DAYS = 3;

export function isSubscriptionExpiringSoon(profile: {
  statusAssinatura: string;
  expiraEm: Date | string;
}): boolean {
  return (
    isProfileSubscriptionActive(profile) &&
    getDaysRemaining(profile.expiraEm) <= EXPIRING_SOON_DAYS
  );
}

export function describeDaysRemaining(expiraEm: Date | string): string {
  const days = getDaysRemaining(expiraEm);
  if (days <= 0) return "hoje";
  if (days === 1) return "amanhã";
  return `em ${days} dias`;
}

export function buildChargeMessage(params: {
  fullName: string;
  studioName: string;
  expiraEm: Date | string;
  isExpired: boolean;
  priceInCents: number;
  pixKey: string;
}): string {
  const dueText = params.isExpired
    ? `venceu em ${formatDateTimeBr(params.expiraEm)} e o espaço está fora do ar`
    : `vence ${describeDaysRemaining(params.expiraEm)} (${formatDateTimeBr(params.expiraEm)})`;

  return [
    `Olá, ${params.fullName}! Tudo bem?`,
    "",
    `A assinatura do Hora Certa do espaço *${params.studioName}* ${dueText}.`,
    "",
    `Para continuar recebendo agendamentos, faça o Pix de *${formatCurrency(params.priceInCents)}* para a chave:`,
    params.pixKey,
    "",
    "Depois é só me mandar o comprovante por aqui que eu libero na hora. Obrigado!",
  ].join("\n");
}

export function buildPaymentProofMessage(params: {
  studioName: string;
  priceInCents: number;
}): string {
  return `Olá! Fiz o Pix de ${formatCurrency(params.priceInCents)} da mensalidade do Hora Certa do espaço ${params.studioName}. Segue o comprovante.`;
}
