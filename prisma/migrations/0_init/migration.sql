-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateEnum
CREATE TYPE "UserRole" AS ENUM ('admin', 'profissional');

-- CreateEnum
CREATE TYPE "DepositType" AS ENUM ('percentual', 'valor_fixo');

-- CreateEnum
CREATE TYPE "SubscriptionStatus" AS ENUM ('teste', 'ativo', 'vencido');

-- CreateEnum
CREATE TYPE "BookingOrigin" AS ENUM ('plataforma', 'manual');

-- CreateEnum
CREATE TYPE "BookingStatus" AS ENUM ('pendente', 'confirmado', 'concluido', 'cancelado');

-- CreateEnum
CREATE TYPE "PaymentStatus" AS ENUM ('pendente', 'pago');

-- CreateEnum
CREATE TYPE "PaymentMethod" AS ENUM ('pix', 'dinheiro', 'cartao');

-- CreateTable
CREATE TABLE "user" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "emailVerified" BOOLEAN NOT NULL DEFAULT false,
    "image" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "user_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "session" (
    "id" TEXT NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "token" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "ipAddress" TEXT,
    "userAgent" TEXT,
    "userId" TEXT NOT NULL,

    CONSTRAINT "session_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "account" (
    "id" TEXT NOT NULL,
    "accountId" TEXT NOT NULL,
    "providerId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "accessToken" TEXT,
    "refreshToken" TEXT,
    "idToken" TEXT,
    "accessTokenExpiresAt" TIMESTAMP(3),
    "refreshTokenExpiresAt" TIMESTAMP(3),
    "scope" TEXT,
    "password" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "account_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "verification" (
    "id" TEXT NOT NULL,
    "identifier" TEXT NOT NULL,
    "value" TEXT NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "verification_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "profiles" (
    "id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "role" "UserRole" NOT NULL DEFAULT 'profissional',
    "status_assinatura" "SubscriptionStatus" NOT NULL DEFAULT 'teste',
    "expira_em" TIMESTAMP(3) NOT NULL,
    "nome_responsavel" TEXT NOT NULL,
    "nome_espaco" TEXT NOT NULL,
    "categoria" TEXT NOT NULL,
    "descricao" TEXT NOT NULL DEFAULT '',
    "foto_url" TEXT,
    "whatsapp" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "endereco" TEXT NOT NULL DEFAULT '',
    "bairro" TEXT NOT NULL DEFAULT '',
    "cidade" TEXT NOT NULL DEFAULT '',
    "chave_pix" TEXT,
    "vitrine_ativa" BOOLEAN NOT NULL DEFAULT true,
    "bloqueio_automatico" BOOLEAN NOT NULL DEFAULT false,
    "dias_trabalho" INTEGER[] DEFAULT ARRAY[1, 2, 3, 4, 5, 6]::INTEGER[],
    "horario_abertura" TEXT NOT NULL DEFAULT '09:00',
    "horario_fechamento" TEXT NOT NULL DEFAULT '19:00',
    "almoco_inicio" TEXT DEFAULT '12:00',
    "almoco_fim" TEXT DEFAULT '13:00',
    "intervalo_grade_minutos" INTEGER NOT NULL DEFAULT 30,
    "sinal_ativo" BOOLEAN NOT NULL DEFAULT false,
    "sinal_tipo" "DepositType" NOT NULL DEFAULT 'percentual',
    "sinal_valor" INTEGER NOT NULL DEFAULT 30,
    "sinal_observacao" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "profiles_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "services" (
    "id" TEXT NOT NULL,
    "profile_id" TEXT NOT NULL,
    "nome" TEXT NOT NULL,
    "descricao" TEXT,
    "preco_centavos" INTEGER NOT NULL,
    "duracao_minutos" INTEGER NOT NULL,
    "higienizacao_minutos" INTEGER NOT NULL DEFAULT 0,
    "ativo" BOOLEAN NOT NULL DEFAULT true,
    "exibir_vitrine" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "services_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "bookings" (
    "id" TEXT NOT NULL,
    "profile_id" TEXT NOT NULL,
    "cliente_nome" TEXT NOT NULL,
    "cliente_whatsapp" TEXT NOT NULL,
    "data_iso" TEXT NOT NULL,
    "hora_inicio" TEXT NOT NULL,
    "hora_fim" TEXT NOT NULL,
    "inicio_em" TIMESTAMP(3) NOT NULL,
    "fim_em" TIMESTAMP(3) NOT NULL,
    "duracao_total_minutos" INTEGER NOT NULL,
    "higienizacao_minutos" INTEGER NOT NULL DEFAULT 0,
    "valor_total_centavos" INTEGER NOT NULL,
    "resumo_servicos" TEXT NOT NULL,
    "servico_ids" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "origem" "BookingOrigin" NOT NULL DEFAULT 'plataforma',
    "status" "BookingStatus" NOT NULL DEFAULT 'pendente',
    "status_pagamento" "PaymentStatus" NOT NULL DEFAULT 'pendente',
    "forma_pagamento" "PaymentMethod",
    "is_encaixe" BOOLEAN NOT NULL DEFAULT false,
    "sinal_valor_centavos" INTEGER NOT NULL DEFAULT 0,
    "membro_id" TEXT,
    "observacoes" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "bookings_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "blocked_slots" (
    "id" TEXT NOT NULL,
    "profile_id" TEXT NOT NULL,
    "data_iso" TEXT NOT NULL,
    "dia_inteiro" BOOLEAN NOT NULL DEFAULT false,
    "hora_inicio" TEXT,
    "hora_fim" TEXT,
    "motivo" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "blocked_slots_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "customer_notes" (
    "id" TEXT NOT NULL,
    "profile_id" TEXT NOT NULL,
    "cliente_whatsapp" TEXT NOT NULL,
    "cliente_nome" TEXT,
    "observacoes_tecnicas" TEXT NOT NULL DEFAULT '',
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "customer_notes_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "membros_equipe" (
    "id" TEXT NOT NULL,
    "profile_id" TEXT NOT NULL,
    "nome" TEXT NOT NULL,
    "ativo" BOOLEAN NOT NULL DEFAULT true,
    "dias_trabalho" INTEGER[] DEFAULT ARRAY[1, 2, 3, 4, 5, 6]::INTEGER[],
    "horario_inicio" TEXT NOT NULL DEFAULT '09:00',
    "horario_fim" TEXT NOT NULL DEFAULT '18:00',
    "almoco_inicio" TEXT,
    "almoco_fim" TEXT,
    "ordem" INTEGER NOT NULL DEFAULT 0,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "membros_equipe_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "inscricoes_push" (
    "id" TEXT NOT NULL,
    "profile_id" TEXT NOT NULL,
    "endpoint" TEXT NOT NULL,
    "p256dh" TEXT NOT NULL,
    "auth" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "inscricoes_push_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "pagamentos_assinatura" (
    "id" TEXT NOT NULL,
    "profile_id" TEXT NOT NULL,
    "valor_centavos" INTEGER NOT NULL,
    "pago_em" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "valido_ate" TIMESTAMP(3) NOT NULL,
    "observacao" TEXT,
    "registrado_por" TEXT,

    CONSTRAINT "pagamentos_assinatura_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "platform_settings" (
    "id" TEXT NOT NULL DEFAULT 'default',
    "admin_name" TEXT NOT NULL DEFAULT 'Administração Hora Certa',
    "admin_whatsapp" TEXT NOT NULL DEFAULT '11999990000',
    "admin_pix_key" TEXT NOT NULL DEFAULT 'pagamentos@horacerta.app',
    "valor_mensal_centavos" INTEGER NOT NULL DEFAULT 4990,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "platform_settings_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "user_email_key" ON "user"("email");

-- CreateIndex
CREATE INDEX "session_userId_idx" ON "session"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "session_token_key" ON "session"("token");

-- CreateIndex
CREATE INDEX "account_userId_idx" ON "account"("userId");

-- CreateIndex
CREATE INDEX "verification_identifier_idx" ON "verification"("identifier");

-- CreateIndex
CREATE UNIQUE INDEX "profiles_user_id_key" ON "profiles"("user_id");

-- CreateIndex
CREATE INDEX "profiles_status_assinatura_expira_em_vitrine_ativa_idx" ON "profiles"("status_assinatura", "expira_em", "vitrine_ativa");

-- CreateIndex
CREATE INDEX "profiles_categoria_idx" ON "profiles"("categoria");

-- CreateIndex
CREATE INDEX "services_profile_id_ativo_exibir_vitrine_idx" ON "services"("profile_id", "ativo", "exibir_vitrine");

-- CreateIndex
CREATE INDEX "bookings_profile_id_data_iso_idx" ON "bookings"("profile_id", "data_iso");

-- CreateIndex
CREATE INDEX "bookings_cliente_whatsapp_inicio_em_idx" ON "bookings"("cliente_whatsapp", "inicio_em");

-- CreateIndex
CREATE INDEX "bookings_membro_id_data_iso_idx" ON "bookings"("membro_id", "data_iso");

-- CreateIndex
CREATE INDEX "blocked_slots_profile_id_data_iso_idx" ON "blocked_slots"("profile_id", "data_iso");

-- CreateIndex
CREATE INDEX "customer_notes_profile_id_idx" ON "customer_notes"("profile_id");

-- CreateIndex
CREATE UNIQUE INDEX "customer_notes_profile_id_cliente_whatsapp_key" ON "customer_notes"("profile_id", "cliente_whatsapp");

-- CreateIndex
CREATE INDEX "membros_equipe_profile_id_ativo_idx" ON "membros_equipe"("profile_id", "ativo");

-- CreateIndex
CREATE UNIQUE INDEX "inscricoes_push_endpoint_key" ON "inscricoes_push"("endpoint");

-- CreateIndex
CREATE INDEX "inscricoes_push_profile_id_idx" ON "inscricoes_push"("profile_id");

-- CreateIndex
CREATE INDEX "pagamentos_assinatura_profile_id_pago_em_idx" ON "pagamentos_assinatura"("profile_id", "pago_em");

-- CreateIndex
CREATE INDEX "pagamentos_assinatura_pago_em_idx" ON "pagamentos_assinatura"("pago_em");

-- AddForeignKey
ALTER TABLE "session" ADD CONSTRAINT "session_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "account" ADD CONSTRAINT "account_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "profiles" ADD CONSTRAINT "profiles_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "services" ADD CONSTRAINT "services_profile_id_fkey" FOREIGN KEY ("profile_id") REFERENCES "profiles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "bookings" ADD CONSTRAINT "bookings_profile_id_fkey" FOREIGN KEY ("profile_id") REFERENCES "profiles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "bookings" ADD CONSTRAINT "bookings_membro_id_fkey" FOREIGN KEY ("membro_id") REFERENCES "membros_equipe"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "blocked_slots" ADD CONSTRAINT "blocked_slots_profile_id_fkey" FOREIGN KEY ("profile_id") REFERENCES "profiles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "customer_notes" ADD CONSTRAINT "customer_notes_profile_id_fkey" FOREIGN KEY ("profile_id") REFERENCES "profiles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "membros_equipe" ADD CONSTRAINT "membros_equipe_profile_id_fkey" FOREIGN KEY ("profile_id") REFERENCES "profiles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "inscricoes_push" ADD CONSTRAINT "inscricoes_push_profile_id_fkey" FOREIGN KEY ("profile_id") REFERENCES "profiles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pagamentos_assinatura" ADD CONSTRAINT "pagamentos_assinatura_profile_id_fkey" FOREIGN KEY ("profile_id") REFERENCES "profiles"("id") ON DELETE CASCADE ON UPDATE CASCADE;
