import Image from "next/image";
import { MapPin } from "lucide-react";
import { Card } from "@/components/ui/card";
import { getInitials } from "@/lib/format";
import {
  formatProfessionalAddress,
  type BookingProfessional,
} from "./booking-types";

export function ProfessionalSummaryCard({
  professional,
}: {
  professional: BookingProfessional;
}) {
  return (
    <Card className="flex-row items-center gap-3.5 rounded-2xl p-3.5 shadow-xs">
      <div className="relative size-14 shrink-0 overflow-hidden rounded-xl border bg-secondary">
        {professional.avatarUrl ? (
          <Image
            src={professional.avatarUrl}
            alt={professional.studioName}
            fill
            sizes="3.5rem"
            className="object-cover"
          />
        ) : (
          <div className="flex size-full items-center justify-center bg-sage-surface text-base font-bold text-sage-text">
            {getInitials(professional.studioName)}
          </div>
        )}
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-xs font-semibold text-muted-foreground">
          Você está agendando em
        </p>
        <h1 className="truncate text-lg leading-tight font-extrabold text-foreground">
          {professional.studioName}
        </h1>
        <p className="flex items-start gap-1 text-sm text-muted-foreground">
          <MapPin className="mt-0.5 size-4 shrink-0 text-primary" />
          <span className="line-clamp-2">
            {formatProfessionalAddress(professional)}
          </span>
        </p>
      </div>
    </Card>
  );
}
