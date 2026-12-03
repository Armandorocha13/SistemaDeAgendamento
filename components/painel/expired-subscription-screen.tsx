"use client";

import { AlertTriangle, Copy, MessageCircle, QrCode } from "lucide-react";
import { toast } from "sonner";
import {
  buildWhatsappUrl,
  formatCurrency,
  formatDateTimeBr,
} from "@/lib/format";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface ExpiredSubscriptionScreenProps {
  studioName: string;
  email: string;
  expiraEm: Date | string;
  adminWhatsapp: string;
  adminPixKey: string;
  monthlyPriceInCents: number;
}

export function ExpiredSubscriptionScreen({
  studioName,
  email,
  expiraEm,
  adminWhatsapp,
  adminPixKey,
  monthlyPriceInCents,
}: ExpiredSubscriptionScreenProps) {
  function handleCopyPix() {
    navigator.clipboard.writeText(adminPixKey);
    toast.success("Chave Pix copiada!");
  }

  const renewalMessage = [
    `Olá! Gostaria de renovar minha assinatura no Hora Certa.`,
    `Espaço: ${studioName}`,
    `E-mail: ${email}`,
  ].join("\n");

  return (
    <div className="mx-auto max-w-xl py-4">
      <Card className="overflow-hidden rounded-2xl border-coral/40 bg-card shadow-sm">
        <div className="bg-coral-surface px-6 py-6 text-center">
          <div className="mx-auto mb-3 flex size-14 items-center justify-center rounded-full bg-coral text-white">
            <AlertTriangle className="size-7" />
          </div>
          <h1 className="text-xl font-extrabold text-foreground">
            Seu acesso está pausado no momento
          </h1>
          <p className="mt-1 text-sm text-coral-text">
            O período do espaço <strong>{studioName}</strong> venceu em{" "}
            {formatDateTimeBr(expiraEm)} e ele foi ocultado automaticamente da
            vitrine pública.
          </p>
        </div>

        <CardHeader className="pb-2">
          <CardTitle className="text-base font-bold">
            Renove em poucos minutos via Pix e WhatsApp
          </CardTitle>
        </CardHeader>

        <CardContent className="space-y-4">
          <div className="space-y-3 rounded-xl border bg-background p-4">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Plano Mensal</span>
              <span className="text-base font-extrabold text-foreground">
                {formatCurrency(monthlyPriceInCents)} / mês
              </span>
            </div>
            <div className="flex flex-col gap-2 border-t pt-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-2 text-sm">
                <QrCode className="size-4 text-primary" />
                <div>
                  <p className="text-xs text-muted-foreground">
                    Chave Pix da Administradora
                  </p>
                  <p className="font-bold text-foreground">{adminPixKey}</p>
                </div>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleCopyPix}
                className="gap-1.5"
              >
                <Copy className="size-3.5" />
                <span>Copiar Pix</span>
              </Button>
            </div>
          </div>

          <Button asChild size="lg" className="h-12 w-full gap-2 rounded-xl font-bold">
            <a
              href={buildWhatsappUrl(adminWhatsapp, renewalMessage)}
              target="_blank"
              rel="noopener noreferrer"
            >
              <MessageCircle className="size-5" />
              <span>Enviar Comprovante e Renovar no WhatsApp</span>
            </a>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
