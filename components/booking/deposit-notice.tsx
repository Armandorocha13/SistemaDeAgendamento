"use client";

import { Copy, HandCoins } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { formatCurrency } from "@/lib/format";

interface DepositNoticeProps {
  depositAmountInCents: number;
  pixKey: string | null;
  depositNote: string | null;
  title: string;
}

export function DepositNotice({
  depositAmountInCents,
  pixKey,
  depositNote,
  title,
}: DepositNoticeProps) {
  async function copyPixKey() {
    if (!pixKey) return;
    try {
      await navigator.clipboard.writeText(pixKey);
      toast.success("Chave Pix copiada!");
    } catch {
      toast.error("Não foi possível copiar. Selecione a chave e copie.");
    }
  }

  return (
    <div className="space-y-3 rounded-2xl border-2 border-amber/50 bg-amber-surface p-4 text-amber-text">
      <div className="flex items-start gap-3">
        <HandCoins className="mt-0.5 size-6 shrink-0" />
        <div className="space-y-1">
          <p className="text-base font-bold">{title}</p>
          <p className="text-2xl font-extrabold">
            {formatCurrency(depositAmountInCents)}
          </p>
          <p className="text-sm">
            O sinal é pago por Pix direto para o profissional.
          </p>
        </div>
      </div>

      {pixKey && (
        <div className="space-y-2 rounded-xl bg-card p-3 text-foreground">
          <p className="text-sm text-muted-foreground">Chave Pix</p>
          <p className="text-base font-bold break-all select-all">{pixKey}</p>
          <Button
            type="button"
            variant="outline"
            onClick={copyPixKey}
            className="h-11 w-full rounded-xl text-base font-semibold"
          >
            <Copy className="size-4" />
            <span>Copiar chave Pix</span>
          </Button>
        </div>
      )}

      {depositNote && <p className="text-sm whitespace-pre-line">{depositNote}</p>}
    </div>
  );
}
