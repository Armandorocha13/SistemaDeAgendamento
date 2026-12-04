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

/**
 * Conta mais uma tentativa e diz se ainda está dentro do limite.
 * Janela fixa: começa na primeira tentativa e zera depois de `windowSeconds`.
 * Se o banco falhar, libera (não trava o cliente por causa do limitador).
 */
export async function consumeRateLimit(params: {
  key: string;
  max: number;
  windowSeconds: number;
}): Promise<boolean> {
  const hashedKey = hashRateLimitKey(`acao:${params.key}`);
  const now = Date.now();
  const windowStartLimit = BigInt(now - params.windowSeconds * 1000);
  const nowMs = BigInt(now);

  try {
    const rows = await prisma.$queryRaw<{ contador: number }[]>`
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
      RETURNING contador
    `;
    await cleanupOldEntries(now);
    return Number(rows[0]?.contador ?? 1) <= params.max;
  } catch (error) {
    console.error("Falha no limitador de tentativas", error);
    return true;
  }
}

// Armazenamento do limitador do Better Auth (login, cadastro, troca de senha).
export const betterAuthRateLimitStorage = {
  async get(key: string) {
    const entry = await prisma.rateLimit.findUnique({
      where: { key: hashRateLimitKey(`auth:${key}`) },
    });
    if (!entry) return undefined;
    return {
      key,
      count: entry.count,
      lastRequest: Number(entry.windowStartMs),
    };
  },
  async set(key: string, value: { count: number; lastRequest: number }) {
    const hashedKey = hashRateLimitKey(`auth:${key}`);
    const data = {
      count: value.count,
      windowStartMs: BigInt(value.lastRequest),
    };
    await prisma.rateLimit.upsert({
      where: { key: hashedKey },
      create: { key: hashedKey, ...data },
      update: data,
    });
  },
};
