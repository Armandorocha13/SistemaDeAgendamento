import { describe, expect, it } from "vitest";
import {
  buildWhatsappUrl,
  formatDateBr,
  formatDuration,
  formatWhatsappMask,
  normalizeWhatsapp,
  parseReaisToCents,
} from "@/lib/format";

describe("WhatsApp", () => {
  it("tira símbolos e o código do país", () => {
    expect(normalizeWhatsapp("+55 (11) 99999-0000")).toBe("11999990000");
    expect(normalizeWhatsapp("(11) 99999-0000")).toBe("11999990000");
  });

  it("aplica a máscara enquanto digita", () => {
    expect(formatWhatsappMask("1")).toBe("(1");
    expect(formatWhatsappMask("11999")).toBe("(11) 999");
    expect(formatWhatsappMask("11999990000")).toBe("(11) 99999-0000");
  });

  it("monta o link do wa.me com o texto codificado", () => {
    expect(buildWhatsappUrl("11999990000", "Olá & tchau")).toBe(
      "https://wa.me/5511999990000?text=Ol%C3%A1%20%26%20tchau",
    );
  });
});

describe("datas, tempo e dinheiro", () => {
  it("formata a data em português", () => {
    expect(formatDateBr("2026-12-05")).toBe("05/12/2026");
  });

  it("formata duração", () => {
    expect(formatDuration(45)).toBe("45 min");
    expect(formatDuration(60)).toBe("1h");
    expect(formatDuration(90)).toBe("1h 30min");
  });

  it("converte reais em centavos", () => {
    expect(parseReaisToCents("14,99")).toBe(1499);
    expect(parseReaisToCents("1.250,50")).toBe(125050);
    expect(parseReaisToCents("abc")).toBe(0);
  });
});
