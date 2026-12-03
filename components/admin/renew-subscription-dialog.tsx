"use client";

import { useState } from "react";
import { CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { formatCurrency, parseReaisToCents } from "@/lib/format";

const RENEWAL_DAYS = 30;

function formatCentsAsReais(cents: number): string {
  return (cents / 100).toFixed(2).replace(".", ",");
}

function computeNewExpiry(expiraEm: Date): Date {
  const baseMs = Math.max(Date.now(), new Date(expiraEm).getTime());
  return new Date(baseMs + RENEWAL_DAYS * 24 * 60 * 60 * 1000);
}

interface RenewSubscriptionDialogProps {
  studioName: string;
  expiraEm: Date;
  defaultPriceInCents: number;
  isUpdating: boolean;
  onConfirm: (paidAmountInCents: number, paymentNote: string) => void;
}

export function RenewSubscriptionDialog({
  studioName,
  expiraEm,
  defaultPriceInCents,
  isUpdating,
  onConfirm,
}: RenewSubscriptionDialogProps) {
  const [amountReais, setAmountReais] = useState(
    formatCentsAsReais(defaultPriceInCents),
  );
  const [paymentNote, setPaymentNote] = useState("");
  const paidAmountInCents = parseReaisToCents(amountReais);
  const newExpiry = computeNewExpiry(expiraEm).toLocaleDateString("pt-BR", {
    timeZone: "America/Sao_Paulo",
  });

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button size="sm" disabled={isUpdating} className="gap-1.5 font-bold">
          <CheckCircle2 className="size-3.5" />
          <span>Recebi o Pix / Renovar +30 dias</span>
        </Button>
      </DialogTrigger>
      <DialogContent className="rounded-2xl">
        <DialogHeader className="text-left">
          <DialogTitle>Registrar pagamento e renovar</DialogTitle>
          <DialogDescription>
            <strong>{studioName}</strong> fica ativo até{" "}
            <strong>{newExpiry}</strong>. O pagamento entra no histórico e no
            total do mês.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-3">
          <div className="space-y-1.5">
            <Label htmlFor="renewAmount">Valor recebido (R$)</Label>
            <Input
              id="renewAmount"
              inputMode="decimal"
              value={amountReais}
              onChange={(e) => setAmountReais(e.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="renewNote">Observação (opcional)</Label>
            <Input
              id="renewNote"
              maxLength={200}
              value={paymentNote}
              onChange={(e) => setPaymentNote(e.target.value)}
              placeholder="Ex.: Pix recebido às 14h, comprovante no WhatsApp"
            />
          </div>
        </div>

        <DialogFooter className="gap-2">
          <DialogClose asChild>
            <Button variant="outline">Cancelar</Button>
          </DialogClose>
          <DialogClose asChild>
            <Button
              disabled={isUpdating}
              onClick={() => onConfirm(paidAmountInCents, paymentNote)}
              className="font-bold"
            >
              Confirmar {formatCurrency(paidAmountInCents)}
            </Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
