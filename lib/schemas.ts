import { z } from "zod";

export const businessFieldSchema = z
  .string()
  .trim()
  .min(2, "Informe seu ramo ou especialidade.")
  .max(60, "Use no máximo 60 caracteres para o ramo.");
