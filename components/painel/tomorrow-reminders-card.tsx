"use client";

import { useMemo, useSyncExternalStore } from "react";
import { BellRing, Check, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useAppOrigin } from "@/hooks/use-app-origin";
import { buildWhatsappUrl, formatDateLong } from "@/lib/format";
import { buildDayBeforeReminderMessage } from "@/lib/reminders";

export interface TomorrowBooking {
  id: string;
  customerName: string;
  customerWhatsapp: string;
  dateStr: string;
  startTimeStr: string;
  servicesSummary: string;
  customerLinkPath: string;
}

const STORAGE_KEY_PREFIX = "hora-certa-lembretes-";
const STORAGE_CHANGE_EVENT = "hora-certa-lembretes-change";

function getStorageKey(dateStr: string) {
  return `${STORAGE_KEY_PREFIX}${dateStr}`;
}

function readSentIdsRaw(dateStr: string): string {
  try {
    return window.localStorage.getItem(getStorageKey(dateStr)) ?? "[]";
  } catch {
    return "[]";
  }
}

function parseSentIds(raw: string): string[] {
  try {
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((id) => typeof id === "string") : [];
  } catch {
    return [];
  }
}

function writeSentIds(dateStr: string, ids: string[]) {
  try {
    window.localStorage.setItem(getStorageKey(dateStr), JSON.stringify(ids));
  } catch {}
  window.dispatchEvent(new Event(STORAGE_CHANGE_EVENT));
}

function subscribeToSentIds(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener(STORAGE_CHANGE_EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(STORAGE_CHANGE_EVENT, onChange);
  };
}

function useSentReminderIds(dateStr: string): string[] {
  const raw = useSyncExternalStore(
    subscribeToSentIds,
    () => readSentIdsRaw(dateStr),
    () => "[]",
  );
  return useMemo(() => parseSentIds(raw), [raw]);
}

interface TomorrowRemindersCardProps {
  bookings: TomorrowBooking[];
  tomorrowDateStr: string;
  studioName: string;
  studioAddress: string;
}

export function TomorrowRemindersCard({
  bookings,
  tomorrowDateStr,
  studioName,
  studioAddress,
}: TomorrowRemindersCardProps) {
  const origin = useAppOrigin();
  const sentIds = useSentReminderIds(tomorrowDateStr);

  if (bookings.length === 0) return null;

  const pendingCount = bookings.filter((b) => !sentIds.includes(b.id)).length;

  function markAsSent(bookingId: string) {
    if (sentIds.includes(bookingId)) return;
    writeSentIds(tomorrowDateStr, [...sentIds, bookingId]);
  }

  return (
    <Card className="gap-3 rounded-2xl border-primary/30 bg-accent/60 p-4 shadow-xs sm:p-5">
      <div className="flex items-start gap-3">
        <BellRing className="mt-0.5 size-5 shrink-0 text-primary" />
        <div>
          <h2 className="text-base font-extrabold text-foreground">
            Lembretes de amanhã ({formatDateLong(tomorrowDateStr)})
          </h2>
          <p className="text-sm text-muted-foreground">
            {pendingCount === 0
              ? "Todos os clientes de amanhã já foram lembrados."
              : `Falta lembrar ${pendingCount} de ${bookings.length}. Um lembrete reduz bastante as faltas.`}
          </p>
        </div>
      </div>

      <ul className="divide-y rounded-xl border bg-card">
        {bookings.map((booking) => {
          const isSent = sentIds.includes(booking.id);
          const message = buildDayBeforeReminderMessage({
            customerName: booking.customerName,
            studioName,
            studioAddress,
            dateStr: booking.dateStr,
            startTimeStr: booking.startTimeStr,
            servicesSummary: booking.servicesSummary,
            myBookingsUrl: `${origin}${booking.customerLinkPath}`,
          });
          return (
            <li
              key={booking.id}
              className="flex items-center justify-between gap-3 px-3 py-2.5"
            >
              <div className="min-w-0">
                <p className="truncate text-sm font-bold text-foreground">
                  {booking.startTimeStr} • {booking.customerName}
                </p>
                <p className="truncate text-xs text-muted-foreground">
                  {booking.servicesSummary}
                </p>
              </div>
              <Button
                asChild
                size="sm"
                variant={isSent ? "outline" : "default"}
                className="shrink-0 gap-1.5 rounded-lg font-semibold"
              >
                <a
                  href={buildWhatsappUrl(booking.customerWhatsapp, message)}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => markAsSent(booking.id)}
                >
                  {isSent ? (
                    <Check className="size-3.5" />
                  ) : (
                    <MessageCircle className="size-3.5" />
                  )}
                  <span>{isSent ? "Lembrado" : "Lembrar"}</span>
                </a>
              </Button>
            </li>
          );
        })}
      </ul>
    </Card>
  );
}
