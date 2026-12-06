import "dotenv/config";
import { describe, expect, it } from "vitest";
import { withRlsContext } from "@/lib/prisma";

const shouldRunDbTests = process.env.RUN_DB_TESTS === "1" && Boolean(process.env.DATABASE_URL);

describe.skipIf(!shouldRunDbTests)("isolamento RLS no PostgreSQL", () => {
  it("impede leitura anônima de notas técnicas, pagamentos e inscrições de push", async () => {
    await withRlsContext({ role: "anon" }, async (tx) => {
      const [notes, payments, push] = await Promise.all([
        tx.customerNote.findMany({ take: 1 }),
        tx.subscriptionPayment.findMany({ take: 1 }),
        tx.pushSubscription.findMany({ take: 1 }),
      ]);
      expect(notes).toEqual([]);
      expect(payments).toEqual([]);
      expect(push).toEqual([]);
    });
  });

  it("impede que um profissional leia notas técnicas ou pagamentos de outro", async () => {
    const professionals = await withRlsContext({ role: "admin" }, async (tx) => {
      return tx.profile.findMany({
        where: { role: "profissional" },
        select: { id: true, userId: true },
        take: 2,
      });
    });

    if (professionals.length < 2) return;
    const [proA, proB] = professionals;

    await withRlsContext(
      { userId: proA.userId, role: "profissional" },
      async (tx) => {
        const otherNotes = await tx.customerNote.findMany({
          where: { profileId: proB.id },
        });
        const otherPayments = await tx.subscriptionPayment.findMany({
          where: { profileId: proB.id },
        });
        expect(otherNotes).toEqual([]);
        expect(otherPayments).toEqual([]);
      },
    );
  });
});
