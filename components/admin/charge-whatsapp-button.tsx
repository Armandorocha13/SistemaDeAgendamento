import { HandCoins } from "lucide-react";
import { Button } from "@/components/ui/button";
import { buildChargeMessage } from "@/lib/billing";
import { buildWhatsappUrl } from "@/lib/format";

interface ChargeWhatsappButtonProps {
  professional: {
    fullName: string;
    studioName: string;
    whatsapp: string;
    expiraEm: Date;
  };
  isExpired: boolean;
  priceInCents: number;
  pixKey: string;
}

export function ChargeWhatsappButton({
  professional,
  isExpired,
  priceInCents,
  pixKey,
}: ChargeWhatsappButtonProps) {
  const message = buildChargeMessage({
    fullName: professional.fullName,
    studioName: professional.studioName,
    expiraEm: professional.expiraEm,
    isExpired,
    priceInCents,
    pixKey,
  });

  return (
    <Button
      asChild
      size="sm"
      variant="outline"
      className="gap-1.5 border-amber/50 bg-amber-surface text-amber-text hover:bg-amber-surface/80 hover:text-amber-text font-semibold"
    >
      <a
        href={buildWhatsappUrl(professional.whatsapp, message)}
        target="_blank"
        rel="noopener noreferrer"
      >
        <HandCoins className="size-3.5" />
        <span>Cobrar no WhatsApp</span>
      </a>
    </Button>
  );
}
