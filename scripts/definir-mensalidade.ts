import "dotenv/config";
import { prisma, withRlsContext } from "../lib/prisma";

async function main() {
  const priceInCents = Number(process.argv[2]);
  if (!Number.isInteger(priceInCents) || priceInCents < 100) {
    throw new Error("Informe o valor em centavos, por exemplo: 1499");
  }

  const settings = await withRlsContext({ role: "admin" }, async (tx) =>
    tx.platformSettings.upsert({
      where: { id: "default" },
      update: { monthlyPriceInCents: priceInCents },
      create: { id: "default", monthlyPriceInCents: priceInCents },
    }),
  );

  console.log(`MENSALIDADE_ATUALIZADA=${settings.monthlyPriceInCents}`);
}

main()
  .catch((error) => {
    console.error("ERRO:", error instanceof Error ? error.message : error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
