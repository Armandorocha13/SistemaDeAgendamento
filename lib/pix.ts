export const PIX_KEY_TYPES = [
  "cpf",
  "cnpj",
  "telefone",
  "email",
  "aleatoria",
] as const;

export type PixKeyType = (typeof PIX_KEY_TYPES)[number];

export const PIX_KEY_TYPE_LABELS: Record<PixKeyType, string> = {
  cpf: "CPF",
  cnpj: "CNPJ",
  telefone: "Celular / Telefone",
  email: "E-mail",
  aleatoria: "Chave aleatória",
};

export const PIX_KEY_TYPE_PLACEHOLDERS: Record<PixKeyType, string> = {
  cpf: "000.000.000-00",
  cnpj: "00.000.000/0000-00",
  telefone: "(11) 99999-9999",
  email: "seuemail@exemplo.com",
  aleatoria: "00000000-0000-0000-0000-000000000000",
};

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX_PIX_EMAIL_LENGTH = 77;

export function isValidCpf(rawDigits: string): boolean {
  const digits = rawDigits.replace(/\D/g, "");
  if (digits.length !== 11 || /^(\d)\1{10}$/.test(digits)) {
    return false;
  }

  let firstSum = 0;
  for (let i = 0; i < 9; i++) {
    firstSum += Number(digits[i]) * (10 - i);
  }
  const firstCheck = ((firstSum * 10) % 11) % 10;
  if (firstCheck !== Number(digits[9])) {
    return false;
  }

  let secondSum = 0;
  for (let i = 0; i < 10; i++) {
    secondSum += Number(digits[i]) * (11 - i);
  }
  const secondCheck = ((secondSum * 10) % 11) % 10;
  return secondCheck === Number(digits[10]);
}

export function isValidCnpj(rawDigits: string): boolean {
  const digits = rawDigits.replace(/\D/g, "");
  if (digits.length !== 14 || /^(\d)\1{13}$/.test(digits)) {
    return false;
  }

  const firstWeights = [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];
  let firstSum = 0;
  for (let i = 0; i < 12; i++) {
    firstSum += Number(digits[i]) * firstWeights[i];
  }
  const firstRem = firstSum % 11;
  const firstCheck = firstRem < 2 ? 0 : 11 - firstRem;
  if (firstCheck !== Number(digits[12])) {
    return false;
  }

  const secondWeights = [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];
  let secondSum = 0;
  for (let i = 0; i < 13; i++) {
    secondSum += Number(digits[i]) * secondWeights[i];
  }
  const secondRem = secondSum % 11;
  const secondCheck = secondRem < 2 ? 0 : 11 - secondRem;
  return secondCheck === Number(digits[13]);
}

export function inferPixKeyType(rawKey: string): PixKeyType {
  const trimmed = rawKey.trim();
  if (trimmed.includes("@")) {
    return "email";
  }
  if (UUID_REGEX.test(trimmed)) {
    return "aleatoria";
  }
  if (trimmed.startsWith("+") || trimmed.includes("(")) {
    return "telefone";
  }
  const digits = trimmed.replace(/\D/g, "");
  if (digits.length === 14 || trimmed.includes("/")) {
    return "cnpj";
  }
  if (digits.length === 11 && isValidCpf(digits)) {
    return "cpf";
  }
  return "telefone";
}

export type PixKeyValidationResult =
  | { ok: true; normalizedKey: string; keyType: PixKeyType }
  | { ok: false; error: string };

export function normalizePixKey(
  rawKey: string,
  explicitType?: PixKeyType | null,
): PixKeyValidationResult {
  const trimmed = rawKey.trim();
  if (!trimmed) {
    return { ok: false, error: "Informe uma chave Pix." };
  }

  const keyType = explicitType ?? inferPixKeyType(trimmed);

  if (keyType === "cpf") {
    const digits = trimmed.replace(/\D/g, "");
    if (!isValidCpf(digits)) {
      return { ok: false, error: "Informe um CPF válido com 11 dígitos." };
    }
    return { ok: true, normalizedKey: digits, keyType };
  }

  if (keyType === "cnpj") {
    const digits = trimmed.replace(/\D/g, "");
    if (!isValidCnpj(digits)) {
      return { ok: false, error: "Informe um CNPJ válido com 14 dígitos." };
    }
    return { ok: true, normalizedKey: digits, keyType };
  }

  if (keyType === "telefone") {
    let digits = trimmed.replace(/\D/g, "");
    if (trimmed.startsWith("+55") && (digits.length === 12 || digits.length === 13)) {
      digits = digits.slice(2);
    } else if (digits.startsWith("55") && (digits.length === 12 || digits.length === 13)) {
      digits = digits.slice(2);
    }

    const ddd = Number(digits.slice(0, 2));
    if ((digits.length !== 10 && digits.length !== 11) || ddd < 11 || ddd > 99) {
      return {
        ok: false,
        error: "Informe um celular ou telefone válido com DDD.",
      };
    }

    return { ok: true, normalizedKey: `+55${digits}`, keyType };
  }

  if (keyType === "email") {
    const lower = trimmed.toLowerCase();
    if (lower.length > MAX_PIX_EMAIL_LENGTH || !EMAIL_REGEX.test(lower)) {
      return {
        ok: false,
        error: "Informe um e-mail válido para a chave Pix.",
      };
    }
    return { ok: true, normalizedKey: lower, keyType };
  }

  const lowerUuid = trimmed.toLowerCase();
  if (!UUID_REGEX.test(lowerUuid)) {
    return {
      ok: false,
      error: "A chave aleatória deve ter 36 caracteres no formato UUID.",
    };
  }
  return { ok: true, normalizedKey: lowerUuid, keyType: "aleatoria" };
}

export function formatPixKeyInput(value: string, keyType: PixKeyType): string {
  if (keyType === "cpf") {
    const d = value.replace(/\D/g, "").slice(0, 11);
    if (d.length <= 3) return d;
    if (d.length <= 6) return `${d.slice(0, 3)}.${d.slice(3)}`;
    if (d.length <= 9) return `${d.slice(0, 3)}.${d.slice(3, 6)}.${d.slice(6)}`;
    return `${d.slice(0, 3)}.${d.slice(3, 6)}.${d.slice(6, 9)}-${d.slice(9)}`;
  }

  if (keyType === "cnpj") {
    const d = value.replace(/\D/g, "").slice(0, 14);
    if (d.length <= 2) return d;
    if (d.length <= 5) return `${d.slice(0, 2)}.${d.slice(2)}`;
    if (d.length <= 8) return `${d.slice(0, 2)}.${d.slice(2, 5)}.${d.slice(5)}`;
    if (d.length <= 12) {
      return `${d.slice(0, 2)}.${d.slice(2, 5)}.${d.slice(5, 8)}/${d.slice(8)}`;
    }
    return `${d.slice(0, 2)}.${d.slice(2, 5)}.${d.slice(5, 8)}/${d.slice(8, 12)}-${d.slice(12)}`;
  }

  if (keyType === "telefone") {
    let d = value.replace(/\D/g, "");
    if (value.trim().startsWith("+55") && d.startsWith("55")) {
      d = d.slice(2);
    }
    d = d.slice(0, 11);
    if (d.length === 0) return "";
    if (d.length <= 2) return `(${d}`;
    if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
    if (d.length <= 10) {
      return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
    }
    return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
  }

  return value.trim();
}

export function formatPixKeyDisplay(
  rawKey: string,
  explicitType?: PixKeyType | null,
): string {
  const type = explicitType ?? inferPixKeyType(rawKey);
  if (type === "cpf" || type === "cnpj" || type === "telefone") {
    return formatPixKeyInput(rawKey, type);
  }
  return rawKey.trim();
}

function encodeTlv(id: string, value: string): string {
  const length = String(value.length).padStart(2, "0");
  return `${id}${length}${value}`;
}

export function sanitizeEmvText(
  input: string | null | undefined,
  maxLength: number,
  fallback: string,
): string {
  const cleaned = (input ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^A-Za-z0-9 ]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .toUpperCase()
    .slice(0, maxLength);

  return cleaned || fallback.slice(0, maxLength);
}

export function buildPixTxId(referenceId?: string | null): string {
  if (!referenceId) {
    return "***";
  }
  const alphanumeric = referenceId.replace(/[^A-Za-z0-9]/g, "").toUpperCase();
  if (!alphanumeric) {
    return "***";
  }
  return `HC${alphanumeric}`.slice(0, 25);
}

export function computeCrc16Ccitt(payload: string): string {
  let crc = 0xffff;
  for (let i = 0; i < payload.length; i++) {
    crc ^= payload.charCodeAt(i) << 8;
    for (let bit = 0; bit < 8; bit++) {
      if ((crc & 0x8000) !== 0) {
        crc = ((crc << 1) ^ 0x1021) & 0xffff;
      } else {
        crc = (crc << 1) & 0xffff;
      }
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, "0");
}

export interface BuildPixBrCodeParams {
  pixKey: string;
  pixKeyType?: PixKeyType | null;
  amountInCents: number;
  holderName: string;
  city?: string | null;
  referenceId?: string | null;
}

export function buildPixBrCode(params: BuildPixBrCodeParams): string | null {
  const normalized = normalizePixKey(params.pixKey, params.pixKeyType);
  const pixKeyForPayload = normalized.ok
    ? normalized.normalizedKey
    : params.pixKey.trim();

  if (!pixKeyForPayload) {
    return null;
  }

  const merchantAccountInfo =
    encodeTlv("00", "br.gov.bcb.pix") + encodeTlv("01", pixKeyForPayload);
  const merchantName = sanitizeEmvText(params.holderName, 25, "PROFISSIONAL");
  const merchantCity = sanitizeEmvText(params.city, 15, "BRASIL");
  const txId = buildPixTxId(params.referenceId);

  const amountField =
    params.amountInCents > 0
      ? encodeTlv("54", (params.amountInCents / 100).toFixed(2))
      : "";

  const basePayload = [
    encodeTlv("00", "01"),
    encodeTlv("26", merchantAccountInfo),
    encodeTlv("52", "0000"),
    encodeTlv("53", "986"),
    amountField,
    encodeTlv("58", "BR"),
    encodeTlv("59", merchantName),
    encodeTlv("60", merchantCity),
    encodeTlv("62", encodeTlv("05", txId)),
    "6304",
  ].join("");

  const crc = computeCrc16Ccitt(basePayload);
  return `${basePayload}${crc}`;
}
