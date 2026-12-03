"use client";

import { AlarmClock, Copy, MessageCircle } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { buildPaymentProofMessage, describeDaysRemaining } from "@/lib/billing";
import { buildWhatsappUrl, formatCurrency, formatDateTimeBr } from "@/lib/format";

export interface BillingInfo {
  adminWhatsapp: string;
  adminPixKey: string;
  monthlyPriceInCents: number;
}

interface SubscriptionReminderBannerProps {
  studioName: string;
  statusAssinatura: string;
  expiraEm: Date;
  billing: BillingInfo;
}

export function SubscriptionReminderBanner({
  studioName,
  statusAssinatura,
  expiraEm,
  billing,
}: SubscriptionReminderBannerProps) {
  const isTrial = statusAssinatura === "teste";
  const dueText = `${describeDaysRemaining(expiraEm)} (${formatDateTimeBr(expiraEm)})`;

  async function copyPixKey() {
    try {
      await navigator.clipboard.writeText(billing.adminPixKey);
      toast.success("Chave Pix copiada!");
    } catch {
      toast.error("Não foi possível copiar. Selecione a chave e copie.");
    }
  }

  return (
    <div className="space-y-3 rounded-2xl border-2 border-amber/50 bg-amber-surface p-4 text-amber-text sm:p-5">
      <div className="flex items-start gap-3">
        <AlarmClock className="mt-0.5 size-5 shrink-0" />
        <div className="space-y-1">
          <p className="text-base font-extrabold">
            {isTrial
              ? `Seu teste grátis termina ${dueText}`
              : `Sua assinatura vence ${dueText}`}
          </p>
          <p className="text-sm">
            Para continuar aparecendo para seus clientes, faça o Pix de{" "}
            <strong>{formatCurrency(billing.monthlyPriceInCents)}</strong> para a
            chave <strong className="break-all">{billing.adminPixKey}</strong> e
            envie o comprovante.
          </p>
        </div>
      </div>
      <div className="flex flex-col gap-2 sm:flex-row">
        <Button
          type="button"
          variant="outline"
          onClick={copyPixKey}
          className="h-11 gap-1.5 rounded-xl bg-card font-semibold"
        >
          <Copy className="size-4" />
          <span>Copiar chave Pix</span>
        </Button>
        <Button asChild className="h-11 gap-1.5 rounded-xl font-bold">
          <a
            href={buildWhatsappUrl(
              billing.adminWhatsapp,
              buildPaymentProofMessage({
                studioName,
                priceInCents: billing.monthlyPriceInCents,
              }),
            )}
            target="_blank"
            rel="noopener noreferrer"
          >
            <MessageCircle className="size-4" />
            <span>Enviar comprovante no WhatsApp</span>
          </a>
        </Button>
      </div>
    </div>
  );
}
