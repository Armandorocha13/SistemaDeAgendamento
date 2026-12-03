"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useAction } from "next-safe-action/hooks";
import {
  AlarmClock,
  Ban,
  CalendarPlus,
  MessageCircle,
  Save,
  Search,
  Settings2,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { toast } from "sonner";
import {
  manageSubscriptionAction,
  updatePlatformSettingsAction,
} from "@/actions/admin";
import {
  buildWhatsappUrl,
  formatCurrency,
  formatDateTimeBr,
  formatWhatsappMask,
} from "@/lib/format";
import { isProfileSubscriptionActive } from "@/lib/schedule-utils";
import {
  EXPIRING_SOON_DAYS,
  describeDaysRemaining,
  isSubscriptionExpiringSoon,
} from "@/lib/billing";
import { ChangePasswordCard } from "@/components/auth/change-password-card";
import { ChargeWhatsappButton } from "./charge-whatsapp-button";
import { RenewSubscriptionDialog } from "./renew-subscription-dialog";
import { SubscriptionStatusBadge } from "@/components/shared/status-badge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

interface AdminProfessionalRow {
  id: string;
  studioName: string;
  fullName: string;
  category: string;
  email: string;
  whatsapp: string;
  neighborhood: string;
  city: string;
  statusAssinatura: "teste" | "ativo" | "vencido";
  expiraEm: Date;
  vitrineAtiva: boolean;
  subscriptionPayments: {
    id: string;
    amountInCents: number;
    paidAt: Date;
    note: string | null;
  }[];
}

interface PlatformSettingsData {
  adminName: string;
  adminWhatsapp: string;
  adminPixKey: string;
  monthlyPriceInCents: number;
}

export function AdminDashboard({
  professionals,
  settings,
  monthRevenue,
}: {
  professionals: AdminProfessionalRow[];
  settings: PlatformSettingsData;
  monthRevenue: { totalInCents: number; paymentsCount: number };
}) {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<
    "todos" | "teste" | "ativo" | "vencido"
  >("todos");
  const [showSettings, setShowSettings] = useState(false);

  const [adminName, setAdminName] = useState(settings.adminName);
  const [adminWhatsapp, setAdminWhatsapp] = useState(
    formatWhatsappMask(settings.adminWhatsapp),
  );
  const [adminPixKey, setAdminPixKey] = useState(settings.adminPixKey);
  const [monthlyReais, setMonthlyReais] = useState(
    (settings.monthlyPriceInCents / 100).toFixed(2),
  );

  const { execute: runSubscriptionOp, isExecuting: isUpdatingSub } = useAction(
    manageSubscriptionAction,
    {
      onSuccess: () => {
        toast.success("Assinatura atualizada!");
        router.refresh();
      },
      onError: ({ error }) => {
        toast.error(error.serverError || "Erro ao atualizar assinatura.");
      },
    },
  );

  const { execute: savePlatformSettings, isExecuting: isSavingSettings } =
    useAction(updatePlatformSettingsAction, {
      onSuccess: () => {
        toast.success("Dados de cobrança atualizados!");
        setShowSettings(false);
        router.refresh();
      },
      onError: ({ error }) => {
        toast.error(error.serverError || "Erro ao salvar configurações.");
      },
    });

  const normalizedRows = useMemo(() => {
    return professionals.map((pro) => {
      const effectiveStatus: "teste" | "ativo" | "vencido" =
        !isProfileSubscriptionActive(pro)
          ? "vencido"
          : pro.statusAssinatura;
      return {
        ...pro,
        effectiveStatus,
        isExpiringSoon: isSubscriptionExpiringSoon(pro),
      };
    });
  }, [professionals]);

  const expiringSoonRows = useMemo(
    () =>
      normalizedRows
        .filter((pro) => pro.isExpiringSoon)
        .sort(
          (a, b) =>
            new Date(a.expiraEm).getTime() - new Date(b.expiraEm).getTime(),
        ),
    [normalizedRows],
  );

  function renewSubscription(
    targetProfileId: string,
    paidAmountInCents: number,
    paymentNote: string,
  ) {
    runSubscriptionOp({
      targetProfileId,
      operation: "renew_30",
      paidAmountInCents,
      paymentNote,
    });
  }

  const metrics = useMemo(() => {
    return {
      total: normalizedRows.length,
      teste: normalizedRows.filter((p) => p.effectiveStatus === "teste").length,
      ativo: normalizedRows.filter((p) => p.effectiveStatus === "ativo").length,
      vencido: normalizedRows.filter((p) => p.effectiveStatus === "vencido")
        .length,
    };
  }, [normalizedRows]);

  const filteredProfessionals = useMemo(() => {
    const q = search.trim().toLowerCase();
    return normalizedRows.filter((pro) => {
      if (statusFilter !== "todos" && pro.effectiveStatus !== statusFilter) {
        return false;
      }
      if (!q) return true;
      return (
        pro.studioName.toLowerCase().includes(q) ||
        pro.fullName.toLowerCase().includes(q) ||
        pro.email.toLowerCase().includes(q) ||
        pro.category.toLowerCase().includes(q) ||
        pro.whatsapp.includes(q.replace(/\D/g, ""))
      );
    });
  }, [normalizedRows, search, statusFilter]);

  function handleSaveSettings(e: React.FormEvent) {
    e.preventDefault();
    const numeric = Number(monthlyReais.replace(",", "."));
    savePlatformSettings({
      adminName,
      adminWhatsapp,
      adminPixKey,
      monthlyPriceInCents: Math.round(
        (Number.isFinite(numeric) ? numeric : 49.9) * 100,
      ),
    });
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 rounded-2xl border bg-card p-5 shadow-xs sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <ShieldCheck className="size-6 text-primary" />
            <h1 className="text-xl font-extrabold text-foreground">
              Administração Geral — Hora Certa
            </h1>
          </div>
          <p className="mt-1 text-xs text-muted-foreground">
            Controle centralizado de assinaturas, testes de 7 dias e renovações
            da plataforma.
          </p>
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={() => setShowSettings((prev) => !prev)}
          className="gap-1.5 rounded-xl font-semibold"
        >
          <Settings2 className="size-4 text-primary" />
          <span>Dados Pix & WhatsApp</span>
        </Button>
      </div>

      {showSettings && (
        <Card className="rounded-2xl border bg-card shadow-xs">
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-extrabold">
              Dados de Renovação (Exibidos para Contas Vencidas)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form
              onSubmit={handleSaveSettings}
              className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4"
            >
              <div className="space-y-1.5">
                <Label htmlFor="admName">Nome / Marca</Label>
                <Input
                  id="admName"
                  required
                  value={adminName}
                  onChange={(e) => setAdminName(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="admWhatsapp">WhatsApp da Admin</Label>
                <Input
                  id="admWhatsapp"
                  required
                  value={adminWhatsapp}
                  onChange={(e) =>
                    setAdminWhatsapp(formatWhatsappMask(e.target.value))
                  }
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="admPix">Chave Pix</Label>
                <Input
                  id="admPix"
                  required
                  value={adminPixKey}
                  onChange={(e) => setAdminPixKey(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="admPrice">Mensalidade (R$)</Label>
                <Input
                  id="admPrice"
                  required
                  value={monthlyReais}
                  onChange={(e) => setMonthlyReais(e.target.value)}
                />
              </div>
              <div className="sm:col-span-2 lg:col-span-4 flex justify-end">
                <Button
                  type="submit"
                  disabled={isSavingSettings}
                  className="gap-1.5 font-bold"
                >
                  <Save className="size-4" />
                  <span>Salvar Dados de Cobrança</span>
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
        <Card className="col-span-2 rounded-2xl border bg-brand-tile p-4 text-primary-foreground shadow-xs lg:col-span-1">
          <p className="text-xs font-semibold text-primary-foreground/80">
            Recebido este mês
          </p>
          <p className="mt-1 text-2xl font-extrabold">
            {formatCurrency(monthRevenue.totalInCents)}
          </p>
          <p className="text-xs text-primary-foreground/80">
            {monthRevenue.paymentsCount === 1
              ? "1 pagamento registrado"
              : `${monthRevenue.paymentsCount} pagamentos registrados`}
          </p>
        </Card>

        <Card className="rounded-2xl border bg-card p-4 shadow-xs">
          <p className="text-xs font-semibold text-muted-foreground">
            Total de Profissionais
          </p>
          <p className="mt-1 text-2xl font-extrabold text-foreground">
            {metrics.total}
          </p>
          <p className="text-xs text-muted-foreground">
            Mensalidade: {formatCurrency(settings.monthlyPriceInCents)}
          </p>
        </Card>

        <Card className="rounded-2xl border bg-card p-4 shadow-xs">
          <p className="text-xs font-semibold text-amber-text">
            Contas em Teste (7 dias)
          </p>
          <p className="mt-1 text-2xl font-extrabold text-amber-text">
            {metrics.teste}
          </p>
          <p className="text-xs text-muted-foreground">Em período gratuito</p>
        </Card>

        <Card className="rounded-2xl border bg-card p-4 shadow-xs">
          <p className="text-xs font-semibold text-sage-text">
            Contas Ativas Pagas
          </p>
          <p className="mt-1 text-2xl font-extrabold text-primary">
            {metrics.ativo}
          </p>
          <p className="text-xs text-muted-foreground">Visíveis na vitrine</p>
        </Card>

        <Card className="rounded-2xl border bg-card p-4 shadow-xs">
          <p className="text-xs font-semibold text-coral-text">Contas Vencidas</p>
          <p className="mt-1 text-2xl font-extrabold text-coral-text">
            {metrics.vencido}
          </p>
          <p className="text-xs text-muted-foreground">Ocultas da vitrine</p>
        </Card>
      </div>

      {expiringSoonRows.length > 0 && (
        <Card className="gap-3 rounded-2xl border-amber/50 bg-amber-surface/60 p-4 shadow-xs sm:p-5">
          <div className="flex items-center gap-2">
            <AlarmClock className="size-5 text-amber-text" />
            <h2 className="text-base font-extrabold text-amber-text">
              Vencendo nos próximos {EXPIRING_SOON_DAYS} dias (
              {expiringSoonRows.length})
            </h2>
          </div>
          <ul className="divide-y divide-amber/30">
            {expiringSoonRows.map((pro) => (
              <li
                key={pro.id}
                className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <p className="text-sm font-bold text-foreground">
                    {pro.studioName}{" "}
                    <span className="font-medium text-muted-foreground">
                      ({pro.effectiveStatus === "teste" ? "teste grátis" : "assinante"})
                    </span>
                  </p>
                  <p className="text-xs text-amber-text">
                    Vence {describeDaysRemaining(pro.expiraEm)} •{" "}
                    {formatDateTimeBr(pro.expiraEm)}
                  </p>
                </div>
                <ChargeWhatsappButton
                  professional={pro}
                  isExpired={false}
                  priceInCents={settings.monthlyPriceInCents}
                  pixKey={settings.adminPixKey}
                />
              </li>
            ))}
          </ul>
        </Card>
      )}


      <section className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar profissional por espaço, nome, e-mail ou WhatsApp..."
              className="h-10 rounded-xl bg-card pl-10"
            />
          </div>
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                { id: "todos", label: "Todos" },
                { id: "teste", label: "Teste" },
                { id: "ativo", label: "Ativos" },
                { id: "vencido", label: "Vencidos" },
              ] as const
            ).map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setStatusFilter(f.id)}
                className={cn(
                  "rounded-xl border px-3 py-1.5 text-xs font-bold transition-all",
                  statusFilter === f.id
                    ? "border-primary bg-primary text-primary-foreground"
                    : "bg-card text-muted-foreground hover:border-primary/40",
                )}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-3">
          {filteredProfessionals.map((pro) => (
            <Card
              key={pro.id}
              className="rounded-2xl border bg-card p-4 shadow-xs sm:p-5"
            >
              <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-base font-extrabold text-foreground">
                      {pro.studioName}
                    </h3>
                    <SubscriptionStatusBadge status={pro.effectiveStatus} />
                    <Badge variant="secondary" className="text-xs">
                      {pro.category}
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Responsável: <strong>{pro.fullName}</strong> • {pro.email} •{" "}
                    {pro.neighborhood}, {pro.city}
                  </p>
                  <p className="text-xs font-semibold text-foreground">
                    Vencimento: {formatDateTimeBr(pro.expiraEm)} • WhatsApp:{" "}
                    {formatWhatsappMask(pro.whatsapp)}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {pro.subscriptionPayments.length === 0
                      ? "Nenhum pagamento registrado ainda."
                      : `Pagamentos: ${pro.subscriptionPayments
                          .map(
                            (payment) =>
                              `${formatDateTimeBr(payment.paidAt)} ${formatCurrency(payment.amountInCents)}`,
                          )
                          .join(" • ")}`}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  <Button asChild variant="outline" size="sm" className="gap-1.5">
                    <a
                      href={buildWhatsappUrl(
                        pro.whatsapp,
                        `Olá ${pro.fullName}, tudo bem? Aqui é da equipe Hora Certa sobre o espaço ${pro.studioName}.`,
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <MessageCircle className="size-3.5 text-primary" />
                      <span>WhatsApp</span>
                    </a>
                  </Button>

                  {(pro.effectiveStatus === "vencido" || pro.isExpiringSoon) && (
                    <ChargeWhatsappButton
                      professional={pro}
                      isExpired={pro.effectiveStatus === "vencido"}
                      priceInCents={settings.monthlyPriceInCents}
                      pixKey={settings.adminPixKey}
                    />
                  )}

                  <RenewSubscriptionDialog
                    studioName={pro.studioName}
                    expiraEm={pro.expiraEm}
                    defaultPriceInCents={settings.monthlyPriceInCents}
                    isUpdating={isUpdatingSub}
                    onConfirm={(paidAmountInCents, paymentNote) =>
                      renewSubscription(pro.id, paidAmountInCents, paymentNote)
                    }
                  />

                  <Button
                    size="sm"
                    variant="outline"
                    disabled={isUpdatingSub}
                    onClick={() =>
                      runSubscriptionOp({
                        targetProfileId: pro.id,
                        operation: "extend_trial_7",
                      })
                    }
                    className="gap-1.5 border-amber/40 bg-amber-surface/50 text-amber-text hover:bg-amber-surface font-semibold"
                  >
                    <CalendarPlus className="size-3.5" />
                    <span>Estender Teste +7 dias</span>
                  </Button>

                  {pro.effectiveStatus !== "vencido" && (
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={isUpdatingSub}
                      onClick={() =>
                        runSubscriptionOp({
                          targetProfileId: pro.id,
                          operation: "suspend",
                        })
                      }
                      className="gap-1.5 border-coral/40 text-coral-text hover:bg-coral-surface"
                    >
                      <Ban className="size-3.5" />
                      <span>Suspender Acesso</span>
                    </Button>
                  )}
                </div>
              </div>
            </Card>
          ))}

          {filteredProfessionals.length === 0 && (
            <Card className="border-dashed py-10 text-center">
              <CardContent className="space-y-2">
                <Sparkles className="mx-auto size-6 text-muted-foreground" />
                <p className="text-sm font-bold">
                  Nenhum profissional encontrado com esse filtro.
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      </section>

      <ChangePasswordCard />
    </div>
  );
}
