"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CalendarDays } from "lucide-react";
import { saveBookingToken } from "@/lib/customer-booking-storage";
import { Button } from "@/components/ui/button";
import {
  CustomerBookingCard,
  type CustomerBookingView,
} from "./customer-booking-card";

export function CustomerBookingDetail({
  booking,
}: {
  booking: CustomerBookingView;
}) {
  const router = useRouter();

  useEffect(() => {
    saveBookingToken(booking.accessToken);
  }, [booking.accessToken]);

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <section className="space-y-2 pt-2 sm:pt-6">
        <p className="flex items-center gap-2 text-base font-bold text-primary">
          <CalendarDays className="size-5" />
          Meu horário
        </p>
        <h1 className="text-3xl leading-tight font-extrabold tracking-tight text-foreground sm:text-4xl">
          Olá, {booking.customerName.trim().split(/\s+/)[0]}!
        </h1>
        <p className="text-base text-muted-foreground">
          Este link é só seu. Guarde-o para ver, trocar ou cancelar o horário.
        </p>
      </section>

      <CustomerBookingCard booking={booking} onChanged={() => router.refresh()} />

      <Button asChild variant="ghost" className="h-11 w-full text-base">
        <Link href="/meus-horarios">Ver todos os meus horários</Link>
      </Button>
    </div>
  );
}
