import { describe, expect, it } from "vitest";
import {
  professionalOnboardingSchema,
  registerProfessionalSchema,
} from "@/lib/schemas";

describe("validação de cadastro e onboarding", () => {
  const validBase = {
    fullName: "Aline Ferreira",
    studioName: "Studio Aline Nails",
    category: "Manicure e Pedicure",
    whatsapp: "(11) 99999-8888",
    neighborhood: "Pinheiros",
    city: "São Paulo",
    address: "Rua Teodoro Sampaio, 100",
  };

  it("aceita onboarding completo via Google", () => {
    const parsed = professionalOnboardingSchema.safeParse(validBase);
    expect(parsed.success).toBe(true);
  });

  it("rejeita categoria curta ou WhatsApp inválido no onboarding", () => {
    const badCategory = professionalOnboardingSchema.safeParse({
      ...validBase,
      category: "A",
    });
    const badPhone = professionalOnboardingSchema.safeParse({
      ...validBase,
      whatsapp: "12345",
    });
    expect(badCategory.success).toBe(false);
    expect(badPhone.success).toBe(false);
  });

  it("exige senha com pelo menos 8 caracteres no cadastro por e-mail", () => {
    const shortPassword = registerProfessionalSchema.safeParse({
      ...validBase,
      email: "aline@exemplo.com",
      password: "1234567",
    });
    const validPassword = registerProfessionalSchema.safeParse({
      ...validBase,
      email: "aline@exemplo.com",
      password: "12345678",
    });
    expect(shortPassword.success).toBe(false);
    expect(validPassword.success).toBe(true);
  });
});
