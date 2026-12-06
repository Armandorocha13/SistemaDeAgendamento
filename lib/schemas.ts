import { z } from "zod";
import { PASSWORD_MIN_LENGTH } from "./constants";

export const businessFieldSchema = z
  .string()
  .trim()
  .min(2, "Informe seu ramo ou especialidade.")
  .max(60, "Use no máximo 60 caracteres para o ramo.");

export const professionalOnboardingSchema = z.object({
  fullName: z.string().trim().min(2, "Informe seu nome completo."),
  studioName: z.string().trim().min(2, "Informe o nome do espaço ou atendimento."),
  category: businessFieldSchema,
  whatsapp: z.string().min(10, "Informe um WhatsApp válido com DDD."),
  neighborhood: z.string().trim().min(2, "Informe o bairro."),
  city: z.string().trim().min(2, "Informe a cidade."),
  address: z.string().optional(),
});

export const registerProfessionalSchema = professionalOnboardingSchema.extend({
  email: z.string().trim().email("Informe um e-mail válido."),
  password: z
    .string()
    .min(
      PASSWORD_MIN_LENGTH,
      `A senha deve ter pelo menos ${PASSWORD_MIN_LENGTH} caracteres.`,
    )
    .max(128),
});
