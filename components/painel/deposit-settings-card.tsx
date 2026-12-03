"use client";

import { AlertTriangle, HandCoins } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { computeDepositInCents, type DepositType } from "@/lib/deposit";
import { formatCurrency, parseReaisToCents } from "@/lib/format";
import { cn } from "@/lib/utils";

const EXAMPLE_SERVICE_PRICE_IN_CENTS = 10000;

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
  depositEnabled: boolean;
  depositType: DepositType;
  depositPercent: string;
  depositFixedReais: string;
  depositNote: string;
  hasPixKey: boolean;
  onDepositEnabledChange: (value: boolean) => void;
  onDepositTypeChange: (value: DepositType) => void;
  onDepositPercentChange: (value: string) => void;
  onDepositFixedReaisChange: (value: string) => void;
  onDepositNoteChange: (value: string) => void;
}

export function DepositSettingsCard({
  depositEnabled,
  depositType,
  depositPercent,
  depositFixedReais,
  depositNote,
  hasPixKey,
  onDepositEnabledChange,
  onDepositTypeChange,
  onDepositPercentChange,
  onDepositFixedReaisChange,
  onDepositNoteChange,
}: DepositSettingsCardProps) {
  const depositValue =
    depositType === "percentual"
      ? Number(depositPercent) || 0
      : parseReaisToCents(depositFixedReais);

  const exampleDeposit = computeDepositInCents(
    { depositEnabled: true, depositType, depositValue },
    EXAMPLE_SERVICE_PRICE_IN_CENTS,
  );

  return (
    <Card className="rounded-2xl border bg-card shadow-xs">
      <CardHeader className="pb-2">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="space-y-1">
            <CardTitle className="flex items-center gap-2 text-base font-extrabold">
              <HandCoins className="size-4 text-primary" />
              <span>Sinal de agendamento</span>
            </CardTitle>
            <p className="text-xs text-muted-foreground">
              Peça um valor adiantado por Pix para garantir o horário e evitar
              faltas. O cliente vê o valor e a sua chave Pix antes de confirmar.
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

      {depositEnabled && (
        <CardContent className="space-y-4">
          {!hasPixKey && (
            <p className="flex items-start gap-2 rounded-xl border border-amber/40 bg-amber-surface p-3 text-sm text-amber-text">
              <AlertTriangle className="mt-0.5 size-4 shrink-0" />
              <span>
                Preencha <strong>Sua Chave Pix</strong> em &quot;Dados do Espaço
                &amp; Contato&quot; para o cliente saber para onde enviar o
                sinal.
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
                <Label htmlFor="depositPercent">Porcentagem do sinal (%)</Label>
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
                <strong>{formatCurrency(EXAMPLE_SERVICE_PRICE_IN_CENTS)}</strong>,
                o cliente paga <strong>{formatCurrency(exampleDeposit)}</strong>{" "}
                de sinal.
              </p>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="depositNote">Recado para o cliente (opcional)</Label>
            <Textarea
              id="depositNote"
              maxLength={300}
              value={depositNote}
              onChange={(e) => onDepositNoteChange(e.target.value)}
              placeholder="Ex.: Envie o comprovante pelo WhatsApp. O sinal é descontado do valor final e devolvido se você cancelar com 24h de antecedência."
              className="min-h-20"
            />
          </div>
        </CardContent>
      )}
    </Card>
  );
}
