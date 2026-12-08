"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CalendarDays, Check, Copy, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { useAppOrigin } from "@/hooks/use-app-origin";
import { saveBookingToken } from "@/lib/customer-booking-storage";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  CustomerBookingCard,
  type CustomerBookingView,
} from "./customer-booking-card";

const LIVE_POLL_INTERVAL_MS = 15_000;

export function CustomerBookingDetail({
  booking,
}: {
  booking: CustomerBookingView;
}) {
  const router = useRouter();
  const origin = useAppOrigin();
  const [hasCopied, setHasCopied] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const personalPath = `/meus-horarios/${booking.accessToken}`;
  const personalUrl = origin ? `${origin}${personalPath}` : personalPath;
  const shouldPoll =
    booking.status === "pendente" || booking.status === "confirmado";

  useEffect(() => {
    saveBookingToken(booking.accessToken);
  }, [booking.accessToken]);

  useEffect(() => {
    if (!shouldPoll) return;

    const refreshIfVisible = () => {
      if (document.visibilityState === "visible") {
        router.refresh();
      }
    };

    const intervalId = window.setInterval(refreshIfVisible, LIVE_POLL_INTERVAL_MS);
    document.addEventListener("visibilitychange", refreshIfVisible);

    return () => {
      window.clearInterval(intervalId);
      document.removeEventListener("visibilitychange", refreshIfVisible);
    };
  }, [router, shouldPoll]);

  async function handleCopyLink() {
    try {
      await navigator.clipboard.writeText(personalUrl);
      setHasCopied(true);
      toast.success("Link copiado! Guarde-o para abrir em qualquer aparelho.");
      window.setTimeout(() => setHasCopied(false), 3000);
    } catch {
      toast.error("Não deu para copiar. Copie o endereço diretamente da barra.");
    }
  }

  function handleManualRefresh() {
    setIsRefreshing(true);
    router.refresh();
    window.setTimeout(() => setIsRefreshing(false), 600);
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <section className="space-y-2 pt-2 sm:pt-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="flex items-center gap-2 text-base font-bold text-primary">
            <CalendarDays className="size-5" />
            Meu horário
          </p>
          <div className="flex items-center gap-2">
            {shouldPoll && (
              <Badge
                variant="outline"
                className="border-sage/40 bg-sage-surface text-sage-text gap-1.5 font-semibold"
              >
                <span className="size-2 animate-pulse rounded-full bg-primary" />
                <span>Atualiza ao vivo</span>
              </Badge>
            )}
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleManualRefresh}
              className="h-8 gap-1.5 rounded-lg text-xs font-semibold"
            >
              <RefreshCw
                className={isRefreshing ? "size-3.5 animate-spin" : "size-3.5"}
              />
              <span>Atualizar</span>
            </Button>
          </div>
        </div>
        <h1 className="text-3xl leading-tight font-extrabold tracking-tight text-foreground sm:text-4xl">
          Olá, {booking.customerName.trim().split(/\s+/)[0]}!
        </h1>
        <p className="text-base text-muted-foreground">
          Este link é só seu. O status abaixo atualiza automaticamente quando o
          profissional confirmar ou alterar o atendimento.
        </p>
      </section>

      <CustomerBookingCard
        booking={booking}
        defaultShowPixQr
        onChanged={() => router.refresh()}
      />

      <div className="space-y-2 rounded-2xl border bg-card p-4 shadow-xs">
        <p className="text-sm font-bold text-foreground">
          Seu link exclusivo para acompanhar em outro aparelho
        </p>
        <div className="flex flex-col gap-2 sm:flex-row">
          <Input
            readOnly
            value={personalUrl}
            aria-label="Link exclusivo do agendamento"
            onClick={(event) => event.currentTarget.select()}
            className="h-10 font-mono text-xs"
          />
          <Button
            type="button"
            variant="outline"
            onClick={handleCopyLink}
            className="h-10 shrink-0 gap-2 rounded-xl font-semibold"
          >
            {hasCopied ? (
              <>
                <Check className="size-4 text-primary" />
                <span>Copiado!</span>
              </>
            ) : (
              <>
                <Copy className="size-4" />
                <span>Copiar link</span>
              </>
            )}
          </Button>
        </div>
      </div>

      <Button asChild variant="ghost" className="h-11 w-full text-base">
        <Link href="/meus-horarios">Ver todos os meus horários</Link>
      </Button>
    </div>
  );
}
