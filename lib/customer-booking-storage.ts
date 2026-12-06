// Lista de links de horários guardada só neste aparelho (sem login).
const STORAGE_KEY = "hora-certa-meus-horarios";
const STORAGE_CHANGE_EVENT = "hora-certa-meus-horarios-change";
const MAX_SAVED_TOKENS = 30;

export function readSavedBookingTokensRaw(): string {
  try {
    return window.localStorage.getItem(STORAGE_KEY) ?? "[]";
  } catch {
    return "[]";
  }
}

export function parseSavedBookingTokens(raw: string): string[] {
  try {
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((token): token is string => typeof token === "string")
      : [];
  } catch {
    return [];
  }
}

function writeSavedBookingTokens(tokens: string[]) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(tokens));
  } catch {}
  window.dispatchEvent(new Event(STORAGE_CHANGE_EVENT));
}

export function saveBookingToken(token: string) {
  const current = parseSavedBookingTokens(readSavedBookingTokensRaw());
  if (current[0] === token) return;
  const next = [token, ...current.filter((saved) => saved !== token)].slice(
    0,
    MAX_SAVED_TOKENS,
  );
  writeSavedBookingTokens(next);
}

export function removeBookingTokens(tokensToRemove: string[]) {
  if (tokensToRemove.length === 0) return;
  const current = parseSavedBookingTokens(readSavedBookingTokensRaw());
  const next = current.filter((token) => !tokensToRemove.includes(token));
  if (next.length !== current.length) writeSavedBookingTokens(next);
}

export function subscribeToSavedBookingTokens(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener(STORAGE_CHANGE_EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(STORAGE_CHANGE_EVENT, onChange);
  };
}

export const MAX_BOOKING_TOKENS_PER_REQUEST = MAX_SAVED_TOKENS;
