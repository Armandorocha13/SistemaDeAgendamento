import { createHash } from "node:crypto";
import { headers } from "next/headers";
import { prisma } from "./prisma";

// Limite de tentativas guardado no Postgres (tabela limites_acesso).
// As chaves vão com hash para não guardar IP nem WhatsApp em texto.
const CLEANUP_PROBABILITY = 0.01;
const CLEANUP_AFTER_MS = 2 * 24 * 60 * 60 * 1000;

export const RATE_LIMIT_MESSAGE =
  "Muitas tentativas seguidas. Aguarde alguns minutos e tente de novo.";

export function hashRateLimitKey(rawKey: string): string {
  return createHash("sha256").update(rawKey).digest("hex");
}

export async function getClientIp(): Promise<string> {
  const requestHeaders = await headers();
  const forwardedFor = requestHeaders.get("x-forwarded-for")?.split(",")[0]?.trim();
  return forwardedFor || requestHeaders.get("x-real-ip") || "sem-ip";
}

async function cleanupOldEntries(now: number) {
  if (Math.random() > CLEANUP_PROBABILITY) return;
  await prisma.rateLimit.deleteMany({
    where: { windowStartMs: { lt: BigInt(now - CLEANUP_AFTER_MS) } },
  });
}

interface RateLimitRule {
  max: number;
  windowSeconds: number;
}

interface RateLimitResult {
  allowed: boolean;
  retryAfterSeconds: number | null;
}

/**
 * Conta mais uma tentativa de forma atômica e diz se ainda está no limite.
 * Janela fixa: começa na primeira tentativa e zera depois de `windowSeconds`.
 */
async function consumeHashedKey(
  hashedKey: string,
  rule: RateLimitRule,
): Promise<RateLimitResult> {
  const now = Date.now();
  const windowMs = rule.windowSeconds * 1000;
  const windowStartLimit = BigInt(now - windowMs);
  const nowMs = BigInt(now);

  const rows = await prisma.$queryRaw<
    { contador: number; marcado_em_ms: bigint }[]
  >`
    INSERT INTO limites_acesso (chave, contador, marcado_em_ms)
    VALUES (${hashedKey}, 1, ${nowMs})
    ON CONFLICT (chave) DO UPDATE SET
      contador = CASE
        WHEN limites_acesso.marcado_em_ms < ${windowStartLimit} THEN 1
        ELSE limites_acesso.contador + 1
      END,
      marcado_em_ms = CASE
        WHEN limites_acesso.marcado_em_ms < ${windowStartLimit} THEN ${nowMs}
        ELSE limites_acesso.marcado_em_ms
      END
    RETURNING contador, marcado_em_ms
  `;
  await cleanupOldEntries(now);

  const count = Number(rows[0]?.contador ?? 1);
  const windowStartMs = Number(rows[0]?.marcado_em_ms ?? now);
  if (count <= rule.max) {
    return { allowed: true, retryAfterSeconds: null };
  }
  return {
    allowed: false,
    retryAfterSeconds: Math.max(1, Math.ceil((windowStartMs + windowMs - now) / 1000)),
  };
}

/**
 * Limite para as Server Actions. Se o banco falhar, libera
 * (não trava o cliente por causa do limitador).
 */
export async function consumeRateLimit(params: {
  key: string;
  max: number;
  windowSeconds: number;
}): Promise<boolean> {
  try {
    const result = await consumeHashedKey(hashRateLimitKey(`acao:${params.key}`), {
      max: params.max,
      windowSeconds: params.windowSeconds,
    });
    return result.allowed;
  } catch (error) {
    console.error("Falha no limitador de tentativas", error);
    return true;
  }
}

// Armazenamento do limitador do Better Auth (login, cadastro, troca de senha).
export const betterAuthRateLimitStorage = {
  async consume(key: string, rule: { window: number; max: number }) {
    try {
      const result = await consumeHashedKey(hashRateLimitKey(`auth:${key}`), {
        max: rule.max,
        windowSeconds: rule.window,
      });
      return { allowed: result.allowed, retryAfter: result.retryAfterSeconds };
    } catch (error) {
      console.error("Falha no limitador de login", error);
      return { allowed: true, retryAfter: null };
    }
  },
};
