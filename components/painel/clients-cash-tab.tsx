"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useAction } from "next-safe-action/hooks";
import {
  DollarSign,
  FileText,
  MessageCircle,
  Save,
  Search,
  Users,
} from "lucide-react";
import { toast } from "sonner";
import { saveCustomerNoteAction } from "@/actions/professional-agenda";
import {
  buildWhatsappUrl,
  formatCurrency,
  formatDateBr,
  formatWhatsappMask,
} from "@/lib/format";
import { PAYMENT_METHOD_LABELS } from "@/lib/constants";
import { BookingStatusBadge } from "@/components/shared/status-badge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

interface ClientBookingRow {
  id: string;
  customerName: string;
  customerWhatsapp: string;
  dateStr: string;
  startTimeStr: string;
  servicesSummary: string;
  totalPriceInCents: number;
  status: string;
  paymentStatus: string;
  paymentMethod: string | null;
}

interface CustomerNoteRow {
  customerWhatsapp: string;
  technicalNotes: string;
}

interface ClientsCashTabProps {
  selectedDateStr: string;
  monthBookings: ClientBookingRow[];
  allBookings: ClientBookingRow[];
  customerNotes: CustomerNoteRow[];
}

export function ClientsCashTab({
  selectedDateStr,
  monthBookings,
  allBookings,
  customerNotes,
}: ClientsCashTabProps) {
  const router = useRouter();
  const [clientSearch, setClientSearch] = useState("");
  const [notesDraft, setNotesDraft] = useState<Record<string, string>>(() => {
    const initial: Record<string, string> = {};
    for (const note of customerNotes) {
      initial[note.customerWhatsapp] = note.technicalNotes;
    }
    return initial;
  });

  const { execute: saveNote, isExecuting: isSavingNote } = useAction(
    saveCustomerNoteAction,
    {
      onSuccess: () => {
        toast.success("Observação técnica salva!");
        router.refresh();
      },
      onError: () => {
        toast.error("Não foi possível salvar a observação.");
      },
    },
  );

  const cashSummary = useMemo(() => {
    const dayRows = monthBookings.filter((b) => b.dateStr === selectedDateStr);
    const dayExpected = dayRows.reduce((acc, b) => acc + b.totalPriceInCents, 0);
    const dayPaid = dayRows
      .filter((b) => b.paymentStatus === "pago")
      .reduce((acc, b) => acc + b.totalPriceInCents, 0);

    const monthExpected = monthBookings.reduce(
      (acc, b) => acc + b.totalPriceInCents,
      0,
    );
    const monthPaidRows = monthBookings.filter(
      (b) => b.paymentStatus === "pago",
    );
    const monthPaid = monthPaidRows.reduce(
      (acc, b) => acc + b.totalPriceInCents,
      0,
    );

    const byMethod = {
      pix: monthPaidRows
        .filter((b) => b.paymentMethod === "pix")
        .reduce((acc, b) => acc + b.totalPriceInCents, 0),
      dinheiro: monthPaidRows
        .filter((b) => b.paymentMethod === "dinheiro")
        .reduce((acc, b) => acc + b.totalPriceInCents, 0),
      cartao: monthPaidRows
        .filter((b) => b.paymentMethod === "cartao")
        .reduce((acc, b) => acc + b.totalPriceInCents, 0),
    };

    return {
      dayExpected,
      dayPaid,
      monthExpected,
      monthPaid,
      byMethod,
    };
  }, [monthBookings, selectedDateStr]);

  const groupedClients = useMemo(() => {
    const map = new Map<
      string,
      {
        whatsapp: string;
        name: string;
        visits: ClientBookingRow[];
        totalSpentCents: number;
      }
    >();

    for (const booking of allBookings) {
      const existing = map.get(booking.customerWhatsapp);
      const paidContribution =
        booking.paymentStatus === "pago" ? booking.totalPriceInCents : 0;

      if (existing) {
        existing.visits.push(booking);
        existing.totalSpentCents += paidContribution;
      } else {
        map.set(booking.customerWhatsapp, {
          whatsapp: booking.customerWhatsapp,
          name: booking.customerName,
          visits: [booking],
          totalSpentCents: paidContribution,
        });
      }
    }

    const q = clientSearch.trim().toLowerCase();
    return Array.from(map.values()).filter((c) => {
      if (!q) return true;
      return (
        c.name.toLowerCase().includes(q) ||
        c.whatsapp.includes(q.replace(/\D/g, ""))
      );
    });
  }, [allBookings, clientSearch]);

  return (
    <div className="space-y-6">
      {/* Caixa Simples */}
      <section className="space-y-3">
        <h2 className="flex items-center gap-2 text-base font-extrabold text-foreground">
          <DollarSign className="size-5 text-primary" />
          <span>Caixa Simples (Pagos vs. Previstos)</span>
        </h2>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Card className="rounded-2xl border bg-card p-4 shadow-xs">
            <p className="text-xs font-semibold text-muted-foreground">
              Recebido em {formatDateBr(selectedDateStr)}
            </p>
            <p className="mt-1 text-2xl font-extrabold text-primary">
              {formatCurrency(cashSummary.dayPaid)}
            </p>
            <p className="text-xs text-muted-foreground">
              Previsto no dia: {formatCurrency(cashSummary.dayExpected)}
            </p>
          </Card>

          <Card className="rounded-2xl border bg-card p-4 shadow-xs">
            <p className="text-xs font-semibold text-muted-foreground">
              Recebido no Mês
            </p>
            <p className="mt-1 text-2xl font-extrabold text-primary">
              {formatCurrency(cashSummary.monthPaid)}
            </p>
            <p className="text-xs text-muted-foreground">
              Previsto no mês: {formatCurrency(cashSummary.monthExpected)}
            </p>
          </Card>

          <Card className="rounded-2xl border bg-card p-4 shadow-xs sm:col-span-2">
            <p className="text-xs font-semibold text-muted-foreground">
              Entradas Pagas por Forma de Pagamento (Mês)
            </p>
            <div className="mt-2.5 grid grid-cols-3 gap-2 text-center">
              <div className="rounded-xl bg-sage-surface/70 p-2.5">
                <p className="text-[11px] font-semibold text-sage-text">Pix</p>
                <p className="text-sm font-extrabold text-foreground">
                  {formatCurrency(cashSummary.byMethod.pix)}
                </p>
              </div>
              <div className="rounded-xl bg-secondary p-2.5">
                <p className="text-[11px] font-semibold text-muted-foreground">
                  Dinheiro
                </p>
                <p className="text-sm font-extrabold text-foreground">
                  {formatCurrency(cashSummary.byMethod.dinheiro)}
                </p>
              </div>
              <div className="rounded-xl bg-secondary p-2.5">
                <p className="text-[11px] font-semibold text-muted-foreground">
                  Cartão
                </p>
                <p className="text-sm font-extrabold text-foreground">
                  {formatCurrency(cashSummary.byMethod.cartao)}
                </p>
              </div>
            </div>
          </Card>
        </div>
      </section>

      {/* Clientes */}
      <section className="space-y-3">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="flex items-center gap-2 text-base font-extrabold text-foreground">
            <Users className="size-5 text-primary" />
            <span>Clientes ({groupedClients.length})</span>
          </h2>
          <div className="relative w-full sm:w-72">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={clientSearch}
              onChange={(e) => setClientSearch(e.target.value)}
              placeholder="Buscar por nome ou WhatsApp..."
              className="pl-9"
            />
          </div>
        </div>

        {groupedClients.length === 0 ? (
          <Card className="border-dashed py-10 text-center">
            <CardContent className="text-sm text-muted-foreground">
              Nenhum cliente encontrado ainda.
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3">
            {groupedClients.map((client) => {
              const currentDraft = notesDraft[client.whatsapp] ?? "";
              return (
                <Card
                  key={client.whatsapp}
                  className="rounded-2xl border bg-card p-4 shadow-xs"
                >
                  <CardHeader className="flex flex-col gap-2 p-0 pb-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <CardTitle className="text-base font-extrabold">
                        {client.name}
                      </CardTitle>
                      <p className="text-xs text-muted-foreground">
                        {formatWhatsappMask(client.whatsapp)} •{" "}
                        {client.visits.length} visita(s) • Total pago:{" "}
                        <strong>{formatCurrency(client.totalSpentCents)}</strong>
                      </p>
                    </div>
                    <Button asChild variant="outline" size="sm" className="gap-1.5">
                      <a
                        href={buildWhatsappUrl(client.whatsapp)}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <MessageCircle className="size-3.5 text-primary" />
                        <span>Conversar no WhatsApp</span>
                      </a>
                    </Button>
                  </CardHeader>

                  <CardContent className="space-y-3 p-0">
                    <div className="space-y-1.5 rounded-xl bg-background p-3">
                      <p className="text-[11px] font-bold text-muted-foreground uppercase">
                        Histórico Recente
                      </p>
                      <div className="space-y-1.5">
                        {client.visits.slice(0, 4).map((visit) => (
                          <div
                            key={visit.id}
                            className="flex flex-wrap items-center justify-between gap-2 text-xs"
                          >
                            <span>
                              <strong>{formatDateBr(visit.dateStr)}</strong> (
                              {visit.startTimeStr}) — {visit.servicesSummary}
                            </span>
                            <div className="flex items-center gap-1.5">
                              <BookingStatusBadge status={visit.status} />
                              {visit.paymentStatus === "pago" &&
                                visit.paymentMethod && (
                                  <Badge variant="secondary" className="text-[10px]">
                                    {PAYMENT_METHOD_LABELS[visit.paymentMethod]}
                                  </Badge>
                                )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="flex items-center gap-1.5 text-xs font-bold text-foreground">
                        <FileText className="size-3.5 text-primary" />
                        <span>Observações Técnicas (alergias, preferências)</span>
                      </label>
                      <div className="flex flex-col gap-2 sm:flex-row">
                        <Textarea
                          value={currentDraft}
                          onChange={(e) =>
                            setNotesDraft((prev) => ({
                              ...prev,
                              [client.whatsapp]: e.target.value,
                            }))
                          }
                          placeholder="Ex.: Alergia a látex, prefere curvatura D 11mm..."
                          className="min-h-14 flex-1 text-xs"
                        />
                        <Button
                          type="button"
                          size="sm"
                          disabled={isSavingNote}
                          onClick={() =>
                            saveNote({
                              customerWhatsapp: client.whatsapp,
                              customerName: client.name,
                              technicalNotes: currentDraft,
                            })
                          }
                          className="gap-1.5 self-end sm:self-stretch font-semibold"
                        >
                          <Save className="size-3.5" />
                          <span>Salvar</span>
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
