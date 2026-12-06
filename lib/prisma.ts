import { PrismaClient, Prisma } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";

const connectionString = process.env.DATABASE_URL!;

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
  pgPool: Pool | undefined;
};

const pool =
  globalForPrisma.pgPool ??
  new Pool({
    connectionString,
    max: 10,
    connectionTimeoutMillis: 10000,
    idleTimeoutMillis: 30000,
  });

const adapter = new PrismaPg(pool);

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    adapter,
  });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.pgPool = pool;
  globalForPrisma.prisma = prisma;
}

export interface RlsContext {
  userId?: string | null;
  // "sistema": tarefas internas do servidor (ex.: enviar avisos de push).
  role?: "admin" | "profissional" | "anon" | "sistema";
  customerWhatsapp?: string | null;
}

const TRANSIENT_CODES = new Set(["P1001", "P1002", "P2024", "P2028", "57P01", "ECONNRESET", "ETIMEDOUT"]);

export function isTransientNeonError(error: unknown): boolean {
  if (!error || typeof error !== "object") return false;
  const err = error as { code?: string; message?: string };
  if (err.code && TRANSIENT_CODES.has(err.code)) return true;
  const msg = (err.message ?? "").toLowerCase();
  return (
    msg.includes("unable to start a transaction in the given time") ||
    msg.includes("can't reach database server") ||
    msg.includes("connection terminated unexpectedly") ||
    msg.includes("connection timeout")
  );
}

function waitMs(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function runWithColdStartRetry<T>(
  operation: () => Promise<T>,
  maxAttempts = 2,
  delayMs = 400,
): Promise<T> {
  let lastError: unknown;
  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    try {
      return await operation();
    } catch (error) {
      lastError = error;
      if (attempt >= maxAttempts || !isTransientNeonError(error)) {
        throw error;
      }
      await waitMs(delayMs * attempt);
    }
  }
  throw lastError;
}

export async function withRlsContext<T>(
  ctx: RlsContext,
  fn: (tx: Prisma.TransactionClient) => Promise<T>,
): Promise<T> {
  return runWithColdStartRetry(() =>
    prisma.$transaction(
      async (tx) => {
        await tx.$executeRaw`
          SELECT
            set_config('app.user_id', ${ctx.userId ?? ""}, true),
            set_config('app.user_role', ${ctx.role ?? "anon"}, true),
            set_config('app.customer_whatsapp', ${ctx.customerWhatsapp ?? ""}, true)
        `;
        return fn(tx);
      },
      {
        maxWait: 10000,
        timeout: 15000,
      },
    ),
  );
}
