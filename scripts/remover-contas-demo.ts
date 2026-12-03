import "dotenv/config";
import { prisma, withRlsContext } from "../lib/prisma";

const DEMO_EMAILS = [
  "manicure@horacerta.app",
  "barbeiro@horacerta.app",
  "lash@horacerta.app",
  "sobrancelha@horacerta.app",
  "epilacao@horacerta.app",
  "cabeleireiro@horacerta.app",
  "estetica@horacerta.app",
  "vencido@horacerta.app",
];

async function main() {
  const result = await withRlsContext({ role: "admin" }, async (tx) => {
    const users = await tx.user.findMany({
      where: { email: { in: DEMO_EMAILS } },
      select: { id: true, email: true },
    });
    const deleted = await tx.user.deleteMany({
      where: { id: { in: users.map((user) => user.id) } },
    });
    return { found: users.map((user) => user.email), deletedCount: deleted.count };
  });

  console.log(`ENCONTRADAS=${result.found.length}`);
  result.found.forEach((email) => console.log(`REMOVIDA=${email}`));
  console.log(`TOTAL_REMOVIDAS=${result.deletedCount}`);
}

main()
  .catch((error) => {
    console.error("ERRO:", error instanceof Error ? error.message : error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
