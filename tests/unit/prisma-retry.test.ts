import { describe, expect, it, vi } from "vitest";
import { isTransientNeonError, runWithColdStartRetry } from "@/lib/prisma";

describe("tolerância a cold start do Neon", () => {
  it("identifica erros transitórios de conexão e início de transação", () => {
    expect(
      isTransientNeonError(new Error("Unable to start a transaction in the given time.")),
    ).toBe(true);
    expect(isTransientNeonError({ code: "P1001", message: "db unreachable" })).toBe(true);
    expect(isTransientNeonError({ code: "P2002", message: "unique constraint" })).toBe(false);
    expect(isTransientNeonError(new Error("Validação inválida"))).toBe(false);
  });

  it("repete uma vez em falha transitória e retorna sucesso na segunda tentativa", async () => {
    const operation = vi
      .fn<() => Promise<string>>()
      .mockRejectedValueOnce(new Error("Unable to start a transaction in the given time."))
      .mockResolvedValueOnce("ok");

    const result = await runWithColdStartRetry(operation, 2, 1);
    expect(result).toBe("ok");
    expect(operation).toHaveBeenCalledTimes(2);
  });

  it("não repete quando o erro é de negócio ou validação", async () => {
    const operation = vi
      .fn<() => Promise<string>>()
      .mockRejectedValueOnce(new Error("Agendamento não encontrado"));

    await expect(runWithColdStartRetry(operation, 2, 1)).rejects.toThrow(
      "Agendamento não encontrado",
    );
    expect(operation).toHaveBeenCalledTimes(1);
  });
});
