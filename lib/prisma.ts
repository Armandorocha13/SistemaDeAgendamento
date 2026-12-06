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

export async function withRlsContext<T>(
  ctx: RlsContext,
  fn: (tx: Prisma.TransactionClient) => Promise<T>,
): Promise<T> {
  return prisma.$transaction(async (tx) => {
    await tx.$executeRaw`
      SELECT
        set_config('app.user_id', ${ctx.userId ?? ""}, true),
        set_config('app.user_role', ${ctx.role ?? "anon"}, true),
        set_config('app.customer_whatsapp', ${ctx.customerWhatsapp ?? ""}, true)
    `;
    return fn(tx);
  });
}
