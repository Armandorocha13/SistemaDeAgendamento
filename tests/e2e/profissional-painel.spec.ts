import { expect, test } from "@playwright/test";

test.describe("acesso do profissional e proteção de rotas", () => {
  test("redireciona painel e admin para /entrar quando deslogado", async ({
    page,
  }) => {
    await page.goto("/painel");
    await expect(page).toHaveURL(/\/entrar/);

    await page.goto("/admin");
    await expect(page).toHaveURL(/\/entrar/);
  });

  test("exibe abas de login e cadastro com senha mínima de 8 caracteres", async ({
    page,
  }) => {
    await page.goto("/entrar");
    await expect(
      page.getByRole("button", { name: /Entrar no Painel/i }),
    ).toBeVisible();

    await page.getByRole("button", { name: /Criar Conta/i }).click();
    await expect(page.locator("#regPassword")).toHaveAttribute("minlength", "8");
  });

  test("permite login do profissional de teste quando credenciais são fornecidas", async ({
    page,
  }) => {
    const email = process.env.E2E_PRO_EMAIL;
    const password = process.env.E2E_PRO_PASSWORD;
    test.skip(!email || !password, "Defina E2E_PRO_EMAIL e E2E_PRO_PASSWORD para testar painel autenticado.");

    await page.goto("/entrar");
    await page.locator("#loginEmail").fill(email!);
    await page.locator("#loginPassword").fill(password!);
    await page.getByRole("button", { name: /^Entrar$/ }).click();

    await expect(page).toHaveURL(/\/painel/, { timeout: 15_000 });
    await expect(page.getByText(/Atendimentos do Dia/i)).toBeVisible();
  });
});
