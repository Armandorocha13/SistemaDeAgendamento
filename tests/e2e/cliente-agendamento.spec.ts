import { expect, test } from "@playwright/test";

test.describe("jornada pública e cliente", () => {
  test.beforeEach(async ({ context }, testInfo) => {
    const baseURL = testInfo.project.use.baseURL ?? "http://localhost:3000";
    await context.addCookies([
      { name: "hora-certa-abertura", value: "1", url: baseURL },
    ]);
  });

  test("carrega vitrine, páginas legais, 404 e healthcheck sem erros", async ({
    page,
    request,
  }) => {
    const pageErrors: string[] = [];
    page.on("pageerror", (error) => pageErrors.push(error.message));

    const health = await request.get("/api/health");
    expect(health.status()).toBe(200);
    const healthJson = (await health.json()) as { status: string };
    expect(healthJson.status).toBe("ok");

    await page.goto("/");
    await expect(
      page.getByRole("heading", { name: /Agende seu horário/i }),
    ).toBeVisible();

    await page.goto("/privacidade");
    await expect(
      page.getByRole("heading", { name: /Política de privacidade/i }),
    ).toBeVisible();

    await page.goto("/termos");
    await expect(
      page.getByRole("heading", { name: /Termos de uso/i }),
    ).toBeVisible();

    await page.goto("/rota-que-nao-existe-404");
    await expect(
      page.getByRole("heading", { name: /Página não encontrada/i }),
    ).toBeVisible();

    expect(pageErrors).toEqual([]);
  });

  test("meus horários exige link válido e não expõe agenda por WhatsApp na URL", async ({
    page,
  }) => {
    await page.goto("/meus-horarios?whatsapp=11999990000");
    await expect(
      page.getByText(/Nenhum horário futuro salvo neste celular/i),
    ).toBeVisible();

    await page.goto("/meus-horarios/token-invalido");
    await expect(
      page.getByRole("heading", { name: /Página não encontrada/i }),
    ).toBeVisible();
  });

  test("busca na vitrine filtra resultados ao digitar", async ({ page }) => {
    await page.goto("/");
    const search = page.locator("#vitrineSearch");
    await search.fill("zzzz-termo-inexistente-999");
    await expect(page.getByText(/Nenhum resultado/i)).toBeVisible();
  });
});
