"use client";

import { useSyncExternalStore } from "react";
import { Copy, ExternalLink, Link2, MessageCircle } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { buildWhatsappShareUrl } from "@/lib/format";

function subscribeToNothing() {
  return () => {};
}

function useAppOrigin(): string {
  return useSyncExternalStore(
    subscribeToNothing,
    () => window.location.origin,
    () => process.env.NEXT_PUBLIC_APP_URL ?? "",
  );
}

interface ShareBookingLinkCardProps {
  profileId: string;
  studioName: string;
}

export function ShareBookingLinkCard({
  profileId,
  studioName,
}: ShareBookingLinkCardProps) {
  const origin = useAppOrigin();
  const bookingPath = `/espaco/${profileId}`;
  const bookingUrl = `${origin}${bookingPath}`;
  const shareMessage = `Olá! Agora você pode marcar seu horário em ${studioName} direto pelo link: ${bookingUrl}\n\nÉ rápido, mostra os horários livres e não precisa baixar nada.`;

  async function copyToClipboard(text: string, successMessage: string) {
    try {
      await navigator.clipboard.writeText(text);
      toast.success(successMessage);
    } catch {
      toast.error("Não foi possível copiar. Selecione o link e copie manualmente.");
    }
  }

  return (
    <Card className="gap-4 rounded-2xl border-primary/40 bg-sage-surface/50 p-5 shadow-xs">
      <div className="space-y-1">
        <h2 className="flex items-center gap-2 text-base font-extrabold text-foreground">
          <Link2 className="size-5 text-primary" />
          Seu link de agendamento
        </h2>
        <p className="text-sm text-muted-foreground">
          Envie para seus clientes ou coloque na bio do Instagram. Eles abrem e
          já caem direto nos seus horários livres.
        </p>
      </div>

      <p className="truncate rounded-xl border bg-card px-4 py-3 font-mono text-sm text-foreground select-all">
        {bookingUrl}
      </p>

      <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
        <Button
          type="button"
          onClick={() => copyToClipboard(bookingUrl, "Link copiado!")}
          className="h-11 rounded-xl font-bold"
        >
          <Copy className="size-4" />
          <span>Copiar meu link</span>
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={() =>
            copyToClipboard(shareMessage, "Mensagem pronta copiada!")
          }
          className="h-11 rounded-xl font-semibold"
        >
          <Copy className="size-4 text-primary" />
          <span>Copiar mensagem pronta</span>
        </Button>
        <Button asChild variant="outline" className="h-11 rounded-xl font-semibold">
          <a
            href={buildWhatsappShareUrl(shareMessage)}
            target="_blank"
            rel="noopener noreferrer"
          >
            <MessageCircle className="size-4 text-primary" />
            <span>Enviar no WhatsApp</span>
          </a>
        </Button>
      </div>

      <a
        href={bookingPath}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary underline-offset-2 hover:underline"
      >
        <ExternalLink className="size-4" />
        Ver como o cliente vê
      </a>
    </Card>
  );
}
