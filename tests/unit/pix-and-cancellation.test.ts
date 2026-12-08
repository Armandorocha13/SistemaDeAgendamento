import { describe, expect, it } from "vitest";
import {
  canCancelBookingOnline,
  canRescheduleBookingOnline,
  getOnlineCancelBlockedMessage,
  ONLINE_CANCEL_BLOCKED_NO_DEPOSIT_MESSAGE,
  ONLINE_CANCEL_BLOCKED_WITH_DEPOSIT_MESSAGE,
} from "@/lib/cancellation-policy";
import {
  buildPixBrCode,
  buildPixTxId,
  computeCrc16Ccitt,
  formatPixKeyInput,
  isValidCnpj,
  isValidCpf,
  normalizePixKey,
} from "@/lib/pix";

describe("gerador Pix BR Code e validação de chaves", () => {
  it("calcula CRC16-CCITT oficial (vetor padrão 123456789 -> 29B1)", () => {
    expect(computeCrc16Ccitt("123456789")).toBe("29B1");
  });

  it("valida e normaliza CPF com máscara", () => {
    expect(isValidCpf("529.982.247-25")).toBe(true);
    expect(isValidCpf("111.111.111-11")).toBe(false);

    const res = normalizePixKey("529.982.247-25", "cpf");
    expect(res).toEqual({
      ok: true,
      normalizedKey: "52998224725",
      keyType: "cpf",
    });
  });

  it("valida e normaliza CNPJ com máscara", () => {
    expect(isValidCnpj("11.222.333/0001-81")).toBe(true);
    expect(isValidCnpj("11.222.333/0001-82")).toBe(false);

    const res = normalizePixKey("11.222.333/0001-81", "cnpj");
    expect(res).toEqual({
      ok: true,
      normalizedKey: "11222333000181",
      keyType: "cnpj",
    });
  });

  it("adiciona prefixo +55 obrigatório em chave Pix de celular", () => {
    const res = normalizePixKey("(11) 98888-7777", "telefone");
    expect(res).toEqual({
      ok: true,
      normalizedKey: "+5511988887777",
      keyType: "telefone",
    });

    expect(formatPixKeyInput("+5511988887777", "telefone")).toBe(
      "(11) 98888-7777",
    );
  });

  it("valida chave e-mail e chave aleatória UUID", () => {
    expect(normalizePixKey("Financeiro@Studio.com.br", "email")).toEqual({
      ok: true,
      normalizedKey: "financeiro@studio.com.br",
      keyType: "email",
    });

    const uuid = "123e4567-e89b-12d3-a456-426614174000";
    expect(normalizePixKey(uuid.toUpperCase(), "aleatoria")).toEqual({
      ok: true,
      normalizedKey: uuid,
      keyType: "aleatoria",
    });
  });

  it("gera payload EMV BR Code com valor, recebedor sem acento, TxID e CRC válido", () => {
    const payload = buildPixBrCode({
      pixKey: "(11) 98888-7777",
      pixKeyType: "telefone",
      amountInCents: 4350,
      holderName: "Estúdio Paula Conceição",
      city: "São Paulo",
      referenceId: "32bc24c4-4bb6-4f48-ad79-a91d30b976d4",
    });

    expect(payload).not.toBeNull();
    const code = payload!;
    expect(code.startsWith("000201")).toBe(true);
    expect(code).toContain("br.gov.bcb.pix");
    expect(code).toContain("+5511988887777");
    expect(code).toContain("5303986");
    expect(code).toContain("540543.50");
    expect(code).toContain("ESTUDIO PAULA CONCEICAO");
    expect(code).toContain("SAO PAULO");

    const txId = buildPixTxId("32bc24c4-4bb6-4f48-ad79-a91d30b976d4");
    expect(txId.length).toBeLessThanOrEqual(25);
    expect(/^[A-Z0-9]+$/.test(txId)).toBe(true);
    expect(code).toContain(txId);

    const expectedCrc = computeCrc16Ccitt(code.slice(0, -4));
    expect(code.slice(-4)).toBe(expectedCrc);
  });
});

describe("política de 24h para cancelamento e troca de horário", () => {
  const now = new Date("2026-12-10T12:00:00.000Z");

  it("permite cancelamento online com exatamente 24h ou mais de antecedência", () => {
    const exact24h = new Date("2026-12-11T12:00:00.000Z");
    const moreThan24h = new Date("2026-12-11T14:30:00.000Z");

    expect(canCancelBookingOnline(exact24h, now)).toBe(true);
    expect(canCancelBookingOnline(moreThan24h, now)).toBe(true);
  });

  it("bloqueia cancelamento online quando faltam menos de 24h", () => {
    const lessThan24h = new Date("2026-12-11T11:59:59.000Z");

    expect(canCancelBookingOnline(lessThan24h, now)).toBe(false);
    expect(getOnlineCancelBlockedMessage(3000)).toBe(
      ONLINE_CANCEL_BLOCKED_WITH_DEPOSIT_MESSAGE,
    );
    expect(getOnlineCancelBlockedMessage(0)).toBe(
      ONLINE_CANCEL_BLOCKED_NO_DEPOSIT_MESSAGE,
    );
  });

  it("exige mínimo de 24h para remarcar online quando há sinal", () => {
    const lessThan24h = new Date("2026-12-11T10:00:00.000Z");
    const moreThan24h = new Date("2026-12-11T15:00:00.000Z");

    expect(canRescheduleBookingOnline(lessThan24h, 3000, now)).toBe(false);
    expect(canRescheduleBookingOnline(moreThan24h, 3000, now)).toBe(true);
    expect(canRescheduleBookingOnline(lessThan24h, 0, now)).toBe(true);
  });
});
