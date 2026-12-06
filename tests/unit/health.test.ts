import { describe, expect, it, vi } from "vitest";

const queryRawMock = vi.fn();

vi.mock("@/lib/prisma", () => ({
  prisma: {
    $queryRaw: (...args: unknown[]) => queryRawMock(...args),
  },
  runWithColdStartRetry: (fn: () => Promise<unknown>) => fn(),
}));

import { GET } from "@/app/api/health/route";

describe("endpoint /api/health", () => {
  it("retorna 200 ok quando o banco responde", async () => {
    queryRawMock.mockResolvedValueOnce([{ "?column?": 1 }]);
    const response = await GET();
    const body = (await response.json()) as { status: string; timestamp?: string };

    expect(response.status).toBe(200);
    expect(body.status).toBe("ok");
    expect(body.timestamp).toBeTruthy();
  });

  it("retorna 503 sem expor detalhes internos quando o banco falha", async () => {
    queryRawMock.mockRejectedValueOnce(new Error("password authentication failed for user neondb"));
    const response = await GET();
    const text = await response.text();

    expect(response.status).toBe(503);
    expect(JSON.parse(text)).toEqual({ status: "error" });
    expect(text).not.toContain("neondb");
  });
});
