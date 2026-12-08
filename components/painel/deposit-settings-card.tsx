"use client";

import { useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Eye,
  EyeOff,
  HandCoins,
  QrCode,
  ShieldCheck,
} from "lucide-react";
import { PixQrCodeCard } from "@/components/shared/pix-qr-code-card";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { computeDepositInCents, type DepositType } from "@/lib/deposit";
import { formatCurrency, parseReaisToCents } from "@/lib/format";
import {
  formatPixKeyInput,
  normalizePixKey,
  PIX_KEY_TYPE_LABELS,
  PIX_KEY_TYPE_PLACEHOLDERS,
  PIX_KEY_TYPES,
  type PixKeyType,
} from "@/lib/pix";
import { cn } from "@/lib/utils";

const EXAMPLE_SERVICE_PRICE_IN_CENTS = 10000;
const FALLBACK_TEST_QR_CENTS = 100;

const DEPOSIT_TYPE_OPTIONS: {
  value: DepositType;
  title: string;
  description: string;
}[] = [
  {
    value: "percentual",
    title: "Porcentagem do valor",
    description: "Ex.: 30% do total dos serviços escolhidos.",
  },
  {
    value: "valor_fixo",
    title: "Valor fixo",
    description: "Ex.: R$ 20,00 em qualquer agendamento.",
  },
];

interface DepositSettingsCardProps {
  pixKey: string;
  pixKeyType: PixKeyType;
  pixHolderName: string;
  defaultHolderName: string;
  city: string;
  depositEnabled: boolean;
  depositType: DepositType;
  depositPercent: string;
  depositFixedReais: string;
  depositNote: string;
  onPixKeyChange: (value: string) => void;
  onPixKeyTypeChange: (value: PixKeyType) => void;
  onPixHolderNameChange: (value: string) => void;
  onDepositEnabledChange: (value: boolean) => void;
  onDepositTypeChange: (value: DepositType) => void;
  onDepositPercentChange: (value: string) => void;
  onDepositFixedReaisChange: (value: string) => void;
  onDepositNoteChange: (value: string) => void;
}

export function DepositSettingsCard({
  pixKey,
  pixKeyType,
  pixHolderName,
  defaultHolderName,
  city,
  depositEnabled,
  depositType,
  depositPercent,
  depositFixedReais,
  depositNote,
  onPixKeyChange,
  onPixKeyTypeChange,
  onPixHolderNameChange,
  onDepositEnabledChange,
  onDepositTypeChange,
  onDepositPercentChange,
  onDepositFixedReaisChange,
  onDepositNoteChange,
}: DepositSettingsCardProps) {
  const [showQrPreview, setShowQrPreview] = useState(false);

  const depositValue =
    depositType === "percentual"
      ? Number(depositPercent) || 0
      : parseReaisToCents(depositFixedReais);

  const exampleDeposit = computeDepositInCents(
    { depositEnabled: true, depositType, depositValue },
    EXAMPLE_SERVICE_PRICE_IN_CENTS,
  );

  const trimmedPixKey = pixKey.trim();
  const pixValidation = trimmedPixKey
    ? normalizePixKey(trimmedPixKey, pixKeyType)
    : null;
  const isPixValid = Boolean(pixValidation?.ok);
  const resolvedHolderName =
    pixHolderName.trim() || defaultHolderName.trim() || "Profissional";
  const previewAmountInCents =
    depositEnabled && exampleDeposit > 0
      ? exampleDeposit
      : FALLBACK_TEST_QR_CENTS;

  function handleSelectKeyType(nextType: PixKeyType) {
    onPixKeyTypeChange(nextType);
    if (trimmedPixKey) {
      onPixKeyChange(formatPixKeyInput(trimmedPixKey, nextType));
    }
  }

  return (
    <Card className="rounded-2xl border bg-card shadow-xs">
      <CardHeader className="pb-2">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="space-y-1">
            <CardTitle className="flex items-center gap-2 text-base font-extrabold">
              <HandCoins className="size-4 text-primary" />
              <span>Chave Pix & Sinal de Agendamento</span>
            </CardTitle>
            <p className="text-xs text-muted-foreground">
              Configure sua chave Pix e decida se deseja cobrar sinal opcional.
              Quando ativo, cada agendamento gera automaticamente um QR Code Pix
              no valor exato do sinal.
            </p>
          </div>
          <label className="flex shrink-0 items-center gap-2.5 text-sm font-bold">
            <Switch
              checked={depositEnabled}
              onCheckedChange={onDepositEnabledChange}
            />
            <span>{depositEnabled ? "Pedindo sinal" : "Sem sinal"}</span>
          </label>
        </div>
      </CardHeader>

      <CardContent className="space-y-5">
        <div className="space-y-3 rounded-xl border bg-muted/25 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="flex items-center gap-1.5 text-sm font-extrabold text-foreground">
              <QrCode className="size-4 text-primary" />
              <span>Sua Chave Pix para recebimentos</span>
            </p>
            {trimmedPixKey &&
              (isPixValid ? (
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-primary">
                  <CheckCircle2 className="size-3.5" />
                  Chave válida para QR Code
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-text">
                  <AlertTriangle className="size-3.5" />
                  {pixValidation && !pixValidation.ok
                    ? pixValidation.error
                    : "Verifique a chave"}
                </span>
              ))}
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs text-muted-foreground">
              Tipo da chave Pix
            </Label>
            <div className="flex flex-wrap gap-1.5">
              {PIX_KEY_TYPES.map((typeOption) => {
                const isSelected = pixKeyType === typeOption;
                return (
                  <button
                    key={typeOption}
                    type="button"
                    onClick={() => handleSelectKeyType(typeOption)}
                    aria-pressed={isSelected}
                    className={cn(
                      "rounded-lg border px-3 py-1.5 text-xs font-bold transition-colors",
                      isSelected
                        ? "border-primary bg-primary text-primary-foreground"
                        : "bg-card text-foreground hover:border-primary/40",
                    )}
                  >
                    {PIX_KEY_TYPE_LABELS[typeOption]}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="setPix">
                Chave Pix ({PIX_KEY_TYPE_LABELS[pixKeyType]})
              </Label>
              <Input
                id="setPix"
                value={pixKey}
                onChange={(e) =>
                  onPixKeyChange(formatPixKeyInput(e.target.value, pixKeyType))
                }
                placeholder={PIX_KEY_TYPE_PLACEHOLDERS[pixKeyType]}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="setPixHolder">
                Nome do titular no banco (opcional)
              </Label>
              <Input
                id="setPixHolder"
                maxLength={60}
                value={pixHolderName}
                onChange={(e) => onPixHolderNameChange(e.target.value)}
                placeholder={defaultHolderName || "Ex.: Maria da Silva"}
              />
            </div>
          </div>

          {isPixValid && pixValidation?.ok && (
            <div className="pt-1">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setShowQrPreview((prev) => !prev)}
                className="h-9 gap-1.5 rounded-xl text-xs font-bold"
              >
                {showQrPreview ? (
                  <>
                    <EyeOff className="size-3.5" />
                    <span>Ocultar prévia do QR Code</span>
                  </>
                ) : (
                  <>
                    <Eye className="size-3.5 text-primary" />
                    <span>Testar meu QR Code Pix agora</span>
                  </>
                )}
              </Button>
            </div>
          )}

          {showQrPreview && isPixValid && pixValidation?.ok && (
            <PixQrCodeCard
              pixKey={pixValidation.normalizedKey}
              pixKeyType={pixValidation.keyType}
              holderName={resolvedHolderName}
              city={city}
              amountInCents={previewAmountInCents}
              title="Pré-visualização do QR Code Pix do seu espaço"
              subtitle="Teste lendo com o aplicativo do seu banco antes de salvar."
              compact
              showPolicyNotice={false}
            />
          )}
        </div>

        {depositEnabled && (
          <div className="space-y-4">
            {!trimmedPixKey && (
              <p className="flex items-start gap-2 rounded-xl border border-amber/40 bg-amber-surface p-3 text-sm text-amber-text">
                <AlertTriangle className="mt-0.5 size-4 shrink-0" />
                <span>
                  Preencha <strong>Sua Chave Pix</strong> acima para que o
                  sistema gere o QR Code de pagamento do sinal a cada
                  agendamento.
                </span>
              </p>
            )}

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {DEPOSIT_TYPE_OPTIONS.map((option) => {
                const isSelected = depositType === option.value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => onDepositTypeChange(option.value)}
                    aria-pressed={isSelected}
                    className={cn(
                      "rounded-xl border p-4 text-left transition-all",
                      isSelected
                        ? "border-primary bg-sage-surface/70 shadow-xs"
                        : "bg-background hover:border-primary/40",
                    )}
                  >
                    <p className="text-sm font-extrabold text-foreground">
                      {option.title}
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {option.description}
                    </p>
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {depositType === "percentual" ? (
                <div className="space-y-1.5">
                  <Label htmlFor="depositPercent">
                    Porcentagem do sinal (%)
                  </Label>
                  <Input
                    id="depositPercent"
                    type="number"
                    inputMode="numeric"
                    min={1}
                    max={100}
                    step={1}
                    value={depositPercent}
                    onChange={(e) => onDepositPercentChange(e.target.value)}
                    placeholder="30"
                  />
                </div>
              ) : (
                <div className="space-y-1.5">
                  <Label htmlFor="depositFixed">Valor do sinal (R$)</Label>
                  <Input
                    id="depositFixed"
                    inputMode="decimal"
                    value={depositFixedReais}
                    onChange={(e) => onDepositFixedReaisChange(e.target.value)}
                    placeholder="20,00"
                  />
                </div>
              )}
              <div className="flex items-end">
                <p className="w-full rounded-xl bg-sage-surface/60 p-3 text-sm text-sage-text">
                  Exemplo: num serviço de{" "}
                  <strong>
                    {formatCurrency(EXAMPLE_SERVICE_PRICE_IN_CENTS)}
                  </strong>
                  , o QR Code será gerado com{" "}
                  <strong>{formatCurrency(exampleDeposit)}</strong> de sinal.
                </p>
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="depositNote">
                Recado para o cliente (opcional)
              </Label>
              <Textarea
                id="depositNote"
                maxLength={300}
                value={depositNote}
                onChange={(e) => onDepositNoteChange(e.target.value)}
                placeholder="Ex.: Após pagar o QR Code Pix, envie o comprovante pelo botão do WhatsApp. O sinal é abatido do valor total no dia."
                className="min-h-20"
              />
            </div>

            <div className="flex items-start gap-2.5 rounded-xl border border-primary/25 bg-sage-surface/40 p-3 text-xs text-foreground">
              <ShieldCheck className="mt-0.5 size-4 shrink-0 text-primary" />
              <span>
                <strong>Política automática de 24h ativa:</strong> o cliente só
                consegue cancelar ou trocar de horário pelo link com pelo menos{" "}
                <strong>24 horas de antecedência</strong> (prazo para devolução
                do sinal). Faltando menos de 24h, o sistema bloqueia a ação
                online e exige contato direto pelo seu WhatsApp.
              </span>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
