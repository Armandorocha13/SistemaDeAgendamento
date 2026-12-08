export const MIN_ONLINE_MODIFICATION_HOURS = 24;
export const MIN_ONLINE_MODIFICATION_MS =
  MIN_ONLINE_MODIFICATION_HOURS * 60 * 60 * 1000;

export const ONLINE_CANCEL_BLOCKED_WITH_DEPOSIT_MESSAGE =
  "Faltam menos de 24 horas para o seu procedimento. O cancelamento com devolução do sinal só é permitido até 24h antes — fale diretamente com o profissional no WhatsApp.";

export const ONLINE_CANCEL_BLOCKED_NO_DEPOSIT_MESSAGE =
  "Faltam menos de 24 horas para o seu procedimento. Para cancelar neste prazo, fale diretamente com o profissional no WhatsApp.";

export const ONLINE_RESCHEDULE_BLOCKED_WITH_DEPOSIT_MESSAGE =
  "Faltam menos de 24 horas para o seu procedimento. A troca de horário online com sinal só fica disponível até 24h antes — fale diretamente com o profissional no WhatsApp.";

export function canModifyBookingOnline(
  startTime: Date | string,
  now: Date = new Date(),
): boolean {
  const startMs =
    typeof startTime === "string"
      ? new Date(startTime).getTime()
      : startTime.getTime();

  if (Number.isNaN(startMs)) {
    return false;
  }

  return startMs - now.getTime() >= MIN_ONLINE_MODIFICATION_MS;
}

export function canCancelBookingOnline(
  startTime: Date | string,
  now: Date = new Date(),
): boolean {
  return canModifyBookingOnline(startTime, now);
}

export function canRescheduleBookingOnline(
  startTime: Date | string,
  depositAmountInCents: number,
  now: Date = new Date(),
): boolean {
  if (depositAmountInCents > 0) {
    return canModifyBookingOnline(startTime, now);
  }
  const startMs =
    typeof startTime === "string"
      ? new Date(startTime).getTime()
      : startTime.getTime();
  return !Number.isNaN(startMs) && startMs > now.getTime();
}

export function getOnlineCancelBlockedMessage(
  depositAmountInCents: number,
): string {
  return depositAmountInCents > 0
    ? ONLINE_CANCEL_BLOCKED_WITH_DEPOSIT_MESSAGE
    : ONLINE_CANCEL_BLOCKED_NO_DEPOSIT_MESSAGE;
}
