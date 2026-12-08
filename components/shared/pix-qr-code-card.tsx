"use client";

import { useState } from "react";
import { Check, Copy, QrCode, ShieldCheck } from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatCurrency } from "@/lib/format";
import {
  buildPixBrCode,
  formatPixKeyDisplay,
  PIX_KEY_TYPE_LABELS,
  inferPixKeyType,
  type PixKeyType,
} from "@/lib/pix";

export interface PixQrCodeCardProps {
  pixKey: string;
  pixKeyType?: PixKeyType | null;
  holderName: string;
  city?: string | null;
  amountInCents: number;
  referenceId?: string | null;
  depositNote?: string | null;
  title?: string;
  subtitle?: string;
  compact?: boolean;
  showPolicyNotice?: boolean;
}

export function PixQrCodeCard({
  pixKey,
  pixKeyType,
  holderName,
  city,
  amountInCents,
  referenceId,
  depositNote,
  title = "Pague o sinal via Pix para garantir seu horário",
  subtitle = "Aponte a câmera do app do seu banco para o QR Code ou use o Pix Copia e Cola.",
  compact = false,
  showPolicyNotice = true,
}: PixQrCodeCardProps) {
  const [copiedPayload, setCopiedPayload] = useState(false);
  const [copiedKey, setCopiedKey] = useState(false);

  const resolvedType = pixKeyType ?? inferPixKeyType(pixKey);
  const pixPayload = buildPixBrCode({
    pixKey,
    pixKeyType: resolvedType,
    amountInCents,
    holderName,
    city,
    referenceId,
  });

  async function handleCopyPayload() {
    if (!pixPayload) return;
    try {
      await navigator.clipboard.writeText(pixPayload);
      setCopiedPayload(true);
      toast.success("Código Pix Copia e Cola copiado! Cole no app do seu banco.");
      window.setTimeout(() => setCopiedPayload(false), 3000);
    } catch {
      toast.error("Não foi possível copiar automaticamente. Selecione o código abaixo.");
    }
  }

  async function handleCopyRawKey() {
    try {
      await navigator.clipboard.writeText(pixKey.trim());
      setCopiedKey(true);
      toast.success("Chave Pix copiada!");
      window.setTimeout(() => setCopiedKey(false), 3000);
    } catch {
      toast.error("Não foi possível copiar a chave Pix.");
    }
  }

  return (
    <div className="space-y-4 rounded-2xl border-2 border-primary/30 bg-sage-surface/50 p-4 text-foreground sm:p-5">
      <div className="flex items-start gap-3">
        <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/15 text-primary">
          <QrCode className="size-5" />
        </div>
        <div className="space-y-1">
          <p className="text-base font-extrabold text-foreground">{title}</p>
          <p className="text-2xl font-extrabold text-primary">
            {formatCurrency(amountInCents)}
          </p>
          <p className="text-sm text-muted-foreground">{subtitle}</p>
        </div>
      </div>

      {pixPayload && (
        <div className="flex flex-col items-center gap-3 rounded-2xl border bg-card p-4 shadow-xs">
          <div className="rounded-xl border bg-white p-3 shadow-2xs">
            <QRCodeSVG
              value={pixPayload}
              size={compact ? 168 : 200}
              level="M"
              marginSize={1}
              title="QR Code Pix do sinal de agendamento"
            />
          </div>

          <div className="w-full space-y-0.5 text-center">
            <p className="text-xs font-semibold text-muted-foreground">
              Recebedor: <span className="text-foreground">{holderName}</span>
            </p>
            <p className="text-xs text-muted-foreground">
              {PIX_KEY_TYPE_LABELS[resolvedType]}:{" "}
              <span className="font-mono font-semibold text-foreground break-all">
                {formatPixKeyDisplay(pixKey, resolvedType)}
              </span>
            </p>
          </div>

          <div className="w-full space-y-2">
            <Input
              readOnly
              value={pixPayload}
              aria-label="Código Pix Copia e Cola"
              onClick={(event) => event.currentTarget.select()}
              className="h-10 bg-muted/40 font-mono text-xs"
            />
            <Button
              type="button"
              size="lg"
              onClick={handleCopyPayload}
              className="h-12 w-full gap-2 rounded-xl text-base font-bold"
            >
              {copiedPayload ? (
                <>
                  <Check className="size-5" />
                  <span>Código Pix copiado!</span>
                </>
              ) : (
                <>
                  <Copy className="size-5" />
                  <span>Copiar código Pix (Copia e Cola)</span>
                </>
              )}
            </Button>

            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={handleCopyRawKey}
              className="h-9 w-full gap-1.5 rounded-xl text-xs font-semibold text-muted-foreground"
            >
              {copiedKey ? (
                <>
                  <Check className="size-3.5 text-primary" />
                  <span>Chave Pix copiada!</span>
                </>
              ) : (
                <>
                  <Copy className="size-3.5" />
                  <span>Prefere digitar a chave? Copiar só a chave Pix</span>
                </>
              )}
            </Button>
          </div>
        </div>
      )}

      {depositNote && (
        <p className="rounded-xl border bg-card/80 p-3 text-sm whitespace-pre-line text-foreground">
          {depositNote}
        </p>
      )}

      {showPolicyNotice && (
        <div className="flex items-start gap-2 rounded-xl border border-amber/40 bg-amber-surface p-3 text-xs font-medium text-amber-text">
          <ShieldCheck className="mt-0.5 size-4 shrink-0" />
          <span>
            Cancelamento e devolução integral do sinal disponíveis somente até{" "}
            <strong>24 horas antes</strong> do procedimento. Após esse prazo,
            qualquer alteração exige contato direto pelo WhatsApp do profissional.
          </span>
        </div>
      )}
    </div>
  );
}
