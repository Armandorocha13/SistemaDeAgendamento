import "dotenv/config";
import { hashPassword } from "better-auth/crypto";
import { prisma, withRlsContext } from "../lib/prisma";

async function main() {
  const newPassword = process.env.ADMIN_NEW_PASSWORD;
  if (!newPassword || newPassword.length < 12) {
    throw new Error("Defina ADMIN_NEW_PASSWORD no .env com pelo menos 12 caracteres.");
  }

  const admins = await withRlsContext({ role: "admin" }, async (tx) =>
    tx.profile.findMany({ where: { role: "admin" }, select: { userId: true } }),
  );
  if (admins.length !== 1) {
    throw new Error(`Esperado 1 admin, encontrado ${admins.length}.`);
  }

  const passwordHash = await hashPassword(newPassword);
  const updated = await prisma.account.updateMany({
    where: { userId: admins[0].userId, providerId: "credential" },
    data: { password: passwordHash },
  });
  const sessions = await prisma.session.deleteMany({ where: { userId: admins[0].userId } });

  console.log(`SENHA_ADMIN_TROCADA=${updated.count} SESSOES_ENCERRADAS=${sessions.count}`);
}

main()
  .catch((error) => {
    console.error("ERRO:", error instanceof Error ? error.message : error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
