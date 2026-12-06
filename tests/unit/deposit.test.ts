import { describe, expect, it } from "vitest";
import { computeDepositInCents, describeDepositRule } from "@/lib/deposit";

describe("sinal via Pix", () => {
  it("não cobra sinal quando está desligado", () => {
    expect(
      computeDepositInCents(
        { depositEnabled: false, depositType: "percentual", depositValue: 30 },
        10000,
      ),
    ).toBe(0);
  });

  it("calcula percentual do valor e arredonda para centavos", () => {
    expect(
      computeDepositInCents(
        { depositEnabled: true, depositType: "percentual", depositValue: 30 },
        4999,
      ),
    ).toBe(1500);
  });

  it("limita o percentual entre 1% e 100%", () => {
    const base = { depositEnabled: true, depositType: "percentual" as const };
    expect(computeDepositInCents({ ...base, depositValue: 500 }, 10000)).toBe(10000);
    expect(computeDepositInCents({ ...base, depositValue: 0 }, 10000)).toBe(100);
  });

  it("valor fixo nunca passa do total", () => {
    expect(
      computeDepositInCents(
        { depositEnabled: true, depositType: "valor_fixo", depositValue: 9000 },
        5000,
      ),
    ).toBe(5000);
  });

  it("valor negativo vira zero", () => {
    expect(
      computeDepositInCents(
        { depositEnabled: true, depositType: "valor_fixo", depositValue: -100 },
        5000,
      ),
    ).toBe(0);
  });

  it("descreve a regra em palavras", () => {
    expect(
      describeDepositRule({
        depositEnabled: true,
        depositType: "percentual",
        depositValue: 30,
      }),
    ).toBe("30% do valor");
  });
});
