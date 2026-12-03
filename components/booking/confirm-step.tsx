import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { formatWhatsappMask } from "@/lib/format";
import { BookingSummary, type BookingSummaryRow } from "./booking-summary";
import { DepositNotice } from "./deposit-notice";
import { StepHeader } from "./step-header";

interface ConfirmStepProps {
  summaryRows: BookingSummaryRow[];
  depositAmountInCents: number;
  pixKey: string | null;
  depositNote: string | null;
  customerName: string;
  customerWhatsapp: string;
  isSubmitting: boolean;
  onCustomerNameChange: (value: string) => void;
  onCustomerWhatsappChange: (value: string) => void;
  onSubmit: (event: React.FormEvent) => void;
  onBack: () => void;
}

export function ConfirmStep({
  summaryRows,
  depositAmountInCents,
  pixKey,
  depositNote,
  customerName,
  customerWhatsapp,
  isSubmitting,
  onCustomerNameChange,
  onCustomerWhatsappChange,
  onSubmit,
  onBack,
}: ConfirmStepProps) {
  return (
    <section className="space-y-6">
      <StepHeader
        onBack={onBack}
        title="Confira e confirme"
        description="Veja se está tudo certo com o seu horário."
      />

      <BookingSummary rows={summaryRows} />

      {depositAmountInCents > 0 && (
        <DepositNotice
          title="Este lugar pede um sinal para garantir o horário"
          depositAmountInCents={depositAmountInCents}
          pixKey={pixKey}
          depositNote={depositNote}
        />
      )}

      <form onSubmit={onSubmit} className="space-y-5">
        <div className="space-y-2">
          <Label htmlFor="customerName" className="text-base font-bold">
            Seu nome
          </Label>
          <Input
            id="customerName"
            required
            autoComplete="name"
            value={customerName}
            onChange={(e) => onCustomerNameChange(e.target.value)}
            placeholder="Ex.: Maria da Silva"
            className="h-14 rounded-xl text-base md:text-base"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="customerWhatsapp" className="text-base font-bold">
            Seu WhatsApp (com DDD)
          </Label>
          <Input
            id="customerWhatsapp"
            required
            type="tel"
            inputMode="tel"
            autoComplete="tel-national"
            value={customerWhatsapp}
            onChange={(e) =>
              onCustomerWhatsappChange(formatWhatsappMask(e.target.value))
            }
            placeholder="(11) 99999-9999"
            aria-describedby="customerWhatsappHelp"
            className="h-14 rounded-xl text-base md:text-base"
          />
          <p id="customerWhatsappHelp" className="text-sm text-muted-foreground">
            Usamos seu WhatsApp apenas para confirmar seu horário e permitir que
            você consulte depois.
          </p>
        </div>

        <Button
          type="submit"
          size="lg"
          disabled={isSubmitting}
          className="h-14 w-full rounded-xl text-lg font-bold"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="size-5 animate-spin" />
              <span>Reservando seu horário...</span>
            </>
          ) : (
            <span>Confirmar agendamento</span>
          )}
        </Button>
        <p className="text-center text-sm text-muted-foreground">
          {depositAmountInCents > 0
            ? "Depois de confirmar, envie o sinal por Pix e avise o profissional."
            : "Não precisa criar conta nem senha."}
        </p>
      </form>
    </section>
  );
}
