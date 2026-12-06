-- CreateTable
CREATE TABLE "limites_acesso" (
    "chave" TEXT NOT NULL,
    "contador" INTEGER NOT NULL DEFAULT 1,
    "marcado_em_ms" BIGINT NOT NULL,

    CONSTRAINT "limites_acesso_pkey" PRIMARY KEY ("chave")
);

-- CreateIndex
CREATE INDEX "limites_acesso_marcado_em_ms_idx" ON "limites_acesso"("marcado_em_ms");

-- Só o servidor (dono da tabela) acessa; outros papéis ficam bloqueados.
ALTER TABLE "limites_acesso" ENABLE ROW LEVEL SECURITY;
