"use client";

import { useEffect, useMemo, useSyncExternalStore } from "react";
import Link from "next/link";
import { useAction } from "next-safe-action/hooks";
import { CalendarDays, Link2, Loader2, RefreshCw } from "lucide-react";
import { getMyBookingsAction } from "@/actions/public-booking";
import {
  MAX_BOOKING_TOKENS_PER_REQUEST,
  parseSavedBookingTokens,
  readSavedBookingTokensRaw,
  removeBookingTokens,
  subscribeToSavedBookingTokens,
} from "@/lib/customer-booking-storage";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { CustomerBookingCard } from "./customer-booking-card";

const SERVER_SNAPSHOT = "[]";
const LIVE_POLL_INTERVAL_MS = 15_000;

export function MyBookingsClient() {
  const rawTokens = useSyncExternalStore(
    subscribeToSavedBookingTokens,
    readSavedBookingTokensRaw,
    () => SERVER_SNAPSHOT,
  );
  const savedTokens = useMemo(
    () =>
      parseSavedBookingTokens(rawTokens).slice(0, MAX_BOOKING_TOKENS_PER_REQUEST),
    [rawTokens],
  );

  const {
    execute: loadBookings,
    result,
    isExecuting,
    hasSucceeded,
  } = useAction(getMyBookingsAction, {
    onSuccess: ({ data }) => {
      if (data?.invalidTokens.length) removeBookingTokens(data.invalidTokens);
    },
  });

  useEffect(() => {
    if (savedTokens.length > 0) loadBookings({ accessTokens: savedTokens });
  }, [savedTokens, loadBookings]);

  useEffect(() => {
    if (savedTokens.length === 0) return;

    const refreshIfVisible = () => {
      if (document.visibilityState === "visible") {
        loadBookings({ accessTokens: savedTokens });
      }
    };

    const intervalId = window.setInterval(refreshIfVisible, LIVE_POLL_INTERVAL_MS);
    document.addEventListener("visibilitychange", refreshIfVisible);

    return () => {
      window.clearInterval(intervalId);
      document.removeEventListener("visibilitychange", refreshIfVisible);
    };
  }, [savedTokens, loadBookings]);

  const bookings = result.data?.bookings ?? [];
  const hasSavedTokens = savedTokens.length > 0;
  const isInitialLoading = hasSavedTokens && !hasSucceeded && isExecuting;

  return (
    <div className="mx-auto max-w-2xl space-y-8">
      <section className="space-y-2 pt-2 sm:pt-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="flex items-center gap-2 text-base font-bold text-primary">
            <CalendarDays className="size-5" />
            Meus Horários
          </p>
          {hasSavedTokens && (
            <div className="flex items-center gap-2">
              <Badge
                variant="outline"
                className="border-sage/40 bg-sage-surface text-sage-text gap-1.5 font-semibold"
              >
                <span className="size-2 animate-pulse rounded-full bg-primary" />
                <span>Tempo real</span>
              </Badge>
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={isExecuting}
                onClick={() => loadBookings({ accessTokens: savedTokens })}
                className="h-8 gap-1.5 rounded-lg text-xs font-semibold"
              >
                <RefreshCw
                  className={isExecuting ? "size-3.5 animate-spin" : "size-3.5"}
                />
                <span>Atualizar</span>
              </Button>
            </div>
          )}
        </div>
        <h1 className="text-3xl leading-tight font-extrabold tracking-tight text-foreground sm:text-4xl">
          Seus horários marcados
        </h1>
        <p className="text-base text-muted-foreground">
          Aqui aparecem os horários que você marcou neste celular. Para acompanhar
          em outro aparelho, copie o link exclusivo gerado ao confirmar o
          agendamento.
        </p>
      </section>

      {isInitialLoading ? (
        <div className="flex items-center justify-center gap-2 py-10 text-muted-foreground">
          <Loader2 className="size-5 animate-spin" />
          <span>Carregando seus horários...</span>
        </div>
      ) : bookings.length === 0 ? (
        <Card className="border-dashed py-10 text-center">
          <CardContent className="space-y-3">
            <Link2 className="mx-auto size-8 text-primary" />
            <p className="text-base text-muted-foreground">
              Nenhum horário futuro salvo neste celular.
            </p>
            <Button asChild size="lg" className="h-12 rounded-xl font-bold">
              <Link href="/">Agendar um horário</Link>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <section className="space-y-4">
          <h2 className="text-lg font-bold text-foreground">
            {bookings.length === 1
              ? "Você tem 1 horário marcado"
              : `Você tem ${bookings.length} horários marcados`}
          </h2>
          <ul className="space-y-4">
            {bookings.map((booking) => (
              <li key={booking.id}>
                <CustomerBookingCard
                  booking={booking}
                  onChanged={() => loadBookings({ accessTokens: savedTokens })}
                />
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
