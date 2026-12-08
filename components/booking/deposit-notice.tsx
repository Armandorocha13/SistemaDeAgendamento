"use client";

import { HandCoins, QrCode, ShieldCheck } from "lucide-react";
import { formatCurrency } from "@/lib/format";

interface DepositNoticeProps {
  depositAmountInCents: number;
  pixKey: string | null;
  depositNote: string | null;
  title: string;
}

export function DepositNotice({
  depositAmountInCents,
  depositNote,
  title,
}: DepositNoticeProps) {
  return (
    <div className="space-y-3 rounded-2xl border-2 border-amber/50 bg-amber-surface p-4 text-amber-text">
      <div className="flex items-start gap-3">
        <HandCoins className="mt-0.5 size-6 shrink-0" />
        <div className="space-y-1">
          <p className="text-base font-bold">{title}</p>
          <p className="text-2xl font-extrabold">
            {formatCurrency(depositAmountInCents)}
          </p>
          <p className="flex items-center gap-1.5 text-sm font-medium">
            <QrCode className="size-4 shrink-0" />
            <span>
              Ao confirmar, geraremos o QR Code Pix exclusivo deste agendamento.
            </span>
          </p>
        </div>
      </div>

      {depositNote && (
        <p className="rounded-xl bg-card/70 p-3 text-sm whitespace-pre-line text-foreground">
          {depositNote}
        </p>
      )}

      <div className="flex items-start gap-2 rounded-xl bg-card/85 p-3 text-xs font-medium text-foreground">
        <ShieldCheck className="mt-0.5 size-4 shrink-0 text-primary" />
        <span>
          <strong>Regra de cancelamento:</strong> devolução integral do sinal
          somente para cancelamentos feitos até <strong>24 horas antes</strong>{" "}
          do procedimento. Faltando menos de 24h, o contato deve ser feito
          diretamente pelo WhatsApp do profissional.
        </span>
      </div>
    </div>
  );
}
