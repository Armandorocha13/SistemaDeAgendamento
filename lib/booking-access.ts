import { createHmac, timingSafeEqual } from "node:crypto";

// Link secreto do cliente: "<id do agendamento>.<assinatura HMAC>".
// Só o servidor consegue gerar a assinatura, então ninguém chega ao horário
// de outra pessoa trocando o id ou digitando um número de WhatsApp.
const TOKEN_LABEL = "hora-certa:link-do-cliente:v1:";
const SIGNATURE_LENGTH = 32;
const TOKEN_SEPARATOR = ".";
const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function getSigningSecret(): string {
  const secret = process.env.BETTER_AUTH_SECRET;
  if (!secret) {
    throw new Error("BETTER_AUTH_SECRET não configurado.");
  }
  return secret;
}

function signBookingId(bookingId: string): string {
  return createHmac("sha256", getSigningSecret())
    .update(`${TOKEN_LABEL}${bookingId.toLowerCase()}`)
    .digest("base64url")
    .slice(0, SIGNATURE_LENGTH);
}

export function createBookingAccessToken(bookingId: string): string {
  return `${bookingId}${TOKEN_SEPARATOR}${signBookingId(bookingId)}`;
}

export function buildBookingAccessPath(bookingId: string): string {
  return `/meus-horarios/${createBookingAccessToken(bookingId)}`;
}

export function readBookingAccessToken(token: string): string | null {
  const [bookingId, signature, ...rest] = token.trim().split(TOKEN_SEPARATOR);
  if (rest.length > 0 || !bookingId || !signature) return null;
  if (!UUID_PATTERN.test(bookingId)) return null;
  if (signature.length !== SIGNATURE_LENGTH) return null;

  const expected = Buffer.from(signBookingId(bookingId));
  const received = Buffer.from(signature);
  if (expected.length !== received.length) return null;

  return timingSafeEqual(expected, received) ? bookingId : null;
}
