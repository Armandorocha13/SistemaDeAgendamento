CREATE TYPE "PixKeyType" AS ENUM ('cpf', 'cnpj', 'telefone', 'email', 'aleatoria');

ALTER TABLE "profiles"
  ADD COLUMN "chave_pix_tipo" "PixKeyType",
  ADD COLUMN "pix_titular_nome" TEXT;

ALTER TABLE "bookings"
  ADD COLUMN "sinal_pago" BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN "cancelado_em" TIMESTAMP(3),
  ADD COLUMN "sinal_reembolsavel" BOOLEAN;
