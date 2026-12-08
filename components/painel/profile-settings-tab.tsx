"use client";

import { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useAction } from "next-safe-action/hooks";
import { Loader2, Save, ShieldAlert, Store } from "lucide-react";
import { toast } from "sonner";
import { updateProfileSettingsAction } from "@/actions/professional-settings";
import {
  BUSINESS_FIELD_HINT,
  BUSINESS_FIELD_PLACEHOLDER,
  BUSINESS_FIELD_QUESTION,
  PRESET_AVATARS,
  WEEKDAYS,
} from "@/lib/constants";
import { formatWhatsappMask, parseReaisToCents } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import type { DepositType } from "@/lib/deposit";
import {
  formatPixKeyDisplay,
  inferPixKeyType,
  type PixKeyType,
} from "@/lib/pix";
import { DepositSettingsCard } from "./deposit-settings-card";

export interface ProfileSettingsData {
  fullName: string;
  studioName: string;
  category: string;
  bio: string;
  avatarUrl: string | null;
  whatsapp: string;
  address: string;
  neighborhood: string;
  city: string;
  pixKey: string | null;
  pixKeyType?: PixKeyType | null;
  pixHolderName?: string | null;
  vitrineAtiva: boolean;
  autoBlockEnabled: boolean;
  workingDays: number[];
  openTime: string;
  closeTime: string;
  lunchStart: string | null;
  lunchEnd: string | null;
  slotIntervalMinutes: number;
  depositEnabled: boolean;
  depositType: DepositType;
  depositValue: number;
  depositNote: string | null;
}

export function ProfileSettingsTab({
  profile,
}: {
  profile: ProfileSettingsData;
}) {
  const router = useRouter();
  const [fullName, setFullName] = useState(profile.fullName);
  const [studioName, setStudioName] = useState(profile.studioName);
  const [category, setCategory] = useState(profile.category);
  const [bio, setBio] = useState(profile.bio);
  const [avatarUrl, setAvatarUrl] = useState(profile.avatarUrl ?? "");
  const [whatsapp, setWhatsapp] = useState(
    formatWhatsappMask(profile.whatsapp),
  );
  const [address, setAddress] = useState(profile.address);
  const [neighborhood, setNeighborhood] = useState(profile.neighborhood);
  const [city, setCity] = useState(profile.city);
  const initialPixType: PixKeyType =
    profile.pixKeyType ??
    (profile.pixKey ? inferPixKeyType(profile.pixKey) : "cpf");
  const [pixKeyType, setPixKeyType] = useState<PixKeyType>(initialPixType);
  const [pixKey, setPixKey] = useState(
    profile.pixKey ? formatPixKeyDisplay(profile.pixKey, initialPixType) : "",
  );
  const [pixHolderName, setPixHolderName] = useState(
    profile.pixHolderName ?? "",
  );
  const [depositEnabled, setDepositEnabled] = useState(profile.depositEnabled);
  const [depositType, setDepositType] = useState<DepositType>(
    profile.depositType,
  );
  const [depositPercent, setDepositPercent] = useState(
    profile.depositType === "percentual" ? String(profile.depositValue) : "30",
  );
  const [depositFixedReais, setDepositFixedReais] = useState(
    profile.depositType === "valor_fixo"
      ? (profile.depositValue / 100).toFixed(2).replace(".", ",")
      : "",
  );
  const [depositNote, setDepositNote] = useState(profile.depositNote ?? "");
  const [vitrineAtiva, setVitrineAtiva] = useState(profile.vitrineAtiva);
  const [autoBlockEnabled, setAutoBlockEnabled] = useState(
    profile.autoBlockEnabled,
  );
  const [workingDays, setWorkingDays] = useState<number[]>(profile.workingDays);
  const [openTime, setOpenTime] = useState(profile.openTime);
  const [closeTime, setCloseTime] = useState(profile.closeTime);
  const [lunchStart, setLunchStart] = useState(profile.lunchStart ?? "");
  const [lunchEnd, setLunchEnd] = useState(profile.lunchEnd ?? "");
  const [slotIntervalMinutes, setSlotIntervalMinutes] = useState(
    profile.slotIntervalMinutes,
  );

  const { execute: saveSettings, isExecuting: isSaving } = useAction(
    updateProfileSettingsAction,
    {
      onSuccess: () => {
        toast.success("Configurações atualizadas com sucesso!");
        router.refresh();
      },
      onError: ({ error }) => {
        toast.error(
          error.validationErrors?.category?._errors?.[0] ||
            error.validationErrors?.pixKey?._errors?.[0] ||
            error.validationErrors?.depositValue?._errors?.[0] ||
            error.serverError ||
            "Erro ao salvar configurações.",
        );
      },
    },
  );

  function toggleWeekday(day: number) {
    setWorkingDays((prev) => {
      if (prev.includes(day)) {
        return prev.length > 1 ? prev.filter((d) => d !== day) : prev;
      }
      return [...prev, day].sort();
    });
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    saveSettings({
      fullName,
      studioName,
      category,
      bio,
      avatarUrl,
      whatsapp,
      address,
      neighborhood,
      city,
      pixKey,
      pixKeyType,
      pixHolderName,
      vitrineAtiva,
      autoBlockEnabled,
      workingDays,
      openTime,
      closeTime,
      lunchStart,
      lunchEnd,
      slotIntervalMinutes,
      depositEnabled,
      depositType,
      depositValue:
        depositType === "percentual"
          ? Number(depositPercent) || 0
          : parseReaisToCents(depositFixedReais),
      depositNote,
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Visibilidade na Vitrine */}
      <Card className="rounded-2xl border bg-card p-5 shadow-xs">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <h3 className="flex items-center gap-2 text-base font-extrabold text-foreground">
              <Store className="size-4 text-primary" />
              <span>Visibilidade na Vitrine Pública</span>
            </h3>
            <p className="text-xs text-muted-foreground">
              Pause temporariamente se não estiver aceitando novos agendamentos
              online.
            </p>
          </div>
          <label className="flex items-center gap-2.5 text-sm font-bold">
            <Switch checked={vitrineAtiva} onCheckedChange={setVitrineAtiva} />
            <span>{vitrineAtiva ? "Visível na Vitrine" : "Pausado"}</span>
          </label>
        </div>
      </Card>

      {/* Regra de Bloqueio de Agenda */}
      <Card className="rounded-2xl border bg-card shadow-xs">
        <CardHeader className="pb-2">
          <CardTitle className="flex items-center gap-2 text-base font-extrabold">
            <ShieldAlert className="size-4 text-primary" />
            <span>Regra de Bloqueio de Agenda na Vitrine</span>
          </CardTitle>
          <p className="text-xs text-muted-foreground">
            Escolha como os horários aparecem para os clientes quando você já
            tem agendamentos no dia.
          </p>
        </CardHeader>
        <CardContent className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => setAutoBlockEnabled(true)}
            className={cn(
              "rounded-xl border p-4 text-left transition-all",
              autoBlockEnabled
                ? "border-primary bg-sage-surface/70 shadow-xs"
                : "bg-background hover:border-primary/40",
            )}
          >
            <p className="text-sm font-extrabold text-foreground">
              Bloquear horários automaticamente ao agendar
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              1 cliente por vez. Assim que um horário é reservado, ele some
              automaticamente da vitrine.
            </p>
          </button>

          <button
            type="button"
            onClick={() => setAutoBlockEnabled(false)}
            className={cn(
              "rounded-xl border p-4 text-left transition-all",
              !autoBlockEnabled
                ? "border-primary bg-sage-surface/70 shadow-xs"
                : "bg-background hover:border-primary/40",
            )}
          >
            <p className="text-sm font-extrabold text-foreground">
              Não bloquear automaticamente (Bloqueio Manual)
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              Mantém os horários livres na vitrine para permitir encaixes ou
              equipe. Você bloqueia manualmente quando desejar.
            </p>
          </button>
        </CardContent>
      </Card>

      <DepositSettingsCard
        pixKey={pixKey}
        pixKeyType={pixKeyType}
        pixHolderName={pixHolderName}
        defaultHolderName={fullName}
        city={city}
        depositEnabled={depositEnabled}
        depositType={depositType}
        depositPercent={depositPercent}
        depositFixedReais={depositFixedReais}
        depositNote={depositNote}
        onPixKeyChange={setPixKey}
        onPixKeyTypeChange={setPixKeyType}
        onPixHolderNameChange={setPixHolderName}
        onDepositEnabledChange={setDepositEnabled}
        onDepositTypeChange={setDepositType}
        onDepositPercentChange={setDepositPercent}
        onDepositFixedReaisChange={setDepositFixedReais}
        onDepositNoteChange={setDepositNote}
      />

      {/* Dados do Espaço */}
      <Card className="rounded-2xl border bg-card shadow-xs">
        <CardHeader className="pb-2">
          <CardTitle className="text-base font-extrabold">
            Dados do Espaço & Contato
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="setStudio">Nome do Espaço / Estúdio</Label>
              <Input
                id="setStudio"
                required
                value={studioName}
                onChange={(e) => setStudioName(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="setName">Nome do Responsável</Label>
              <Input
                id="setName"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="setCat">{BUSINESS_FIELD_QUESTION}</Label>
            <Input
              id="setCat"
              required
              maxLength={60}
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              placeholder={BUSINESS_FIELD_PLACEHOLDER}
              aria-describedby="setCat-hint"
            />
            <p id="setCat-hint" className="text-xs text-muted-foreground">
              {BUSINESS_FIELD_HINT}
            </p>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="setWhatsapp">WhatsApp de Atendimento</Label>
            <Input
              id="setWhatsapp"
              required
              value={whatsapp}
              onChange={(e) => setWhatsapp(formatWhatsappMask(e.target.value))}
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="space-y-1.5">
              <Label htmlFor="setAddress">Endereço</Label>
              <Input
                id="setAddress"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="setNeighborhood">Bairro</Label>
              <Input
                id="setNeighborhood"
                required
                value={neighborhood}
                onChange={(e) => setNeighborhood(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="setCity">Cidade</Label>
              <Input
                id="setCity"
                required
                value={city}
                onChange={(e) => setCity(e.target.value)}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="setBio">Descrição na Vitrine</Label>
            <Textarea
              id="setBio"
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Fale brevemente sobre seu trabalho e diferenciais"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="setAvatar">Foto do Espaço (URL HTTPS)</Label>
            <div className="flex items-center gap-3">
              {avatarUrl && (
                <div className="relative size-12 shrink-0 overflow-hidden rounded-xl border">
                  <Image
                    src={avatarUrl}
                    alt="Preview"
                    fill
                    sizes="48px"
                    className="object-cover"
                  />
                </div>
              )}
              <Input
                id="setAvatar"
                value={avatarUrl}
                onChange={(e) => setAvatarUrl(e.target.value)}
                placeholder="https://..."
              />
            </div>
            <div className="flex flex-wrap gap-1.5 pt-1">
              {PRESET_AVATARS.map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => setAvatarUrl(preset.url)}
                  className="rounded-lg border bg-background px-2.5 py-1 text-[11px] font-medium hover:border-primary"
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Expediente */}
      <Card className="rounded-2xl border bg-card shadow-xs">
        <CardHeader className="pb-2">
          <CardTitle className="text-base font-extrabold">
            Expediente e Intervalos
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>Dias de Trabalho</Label>
            <div className="flex flex-wrap gap-2">
              {WEEKDAYS.map((day) => {
                const active = workingDays.includes(day.value);
                return (
                  <button
                    key={day.value}
                    type="button"
                    onClick={() => toggleWeekday(day.value)}
                    className={cn(
                      "rounded-xl border px-3 py-1.5 text-xs font-bold transition-all",
                      active
                        ? "border-primary bg-primary text-primary-foreground"
                        : "bg-background text-muted-foreground hover:border-primary/50",
                    )}
                  >
                    {day.short}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
            <div className="space-y-1.5">
              <Label htmlFor="openTime">Abertura</Label>
              <Input
                id="openTime"
                type="time"
                required
                value={openTime}
                onChange={(e) => setOpenTime(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="closeTime">Fechamento</Label>
              <Input
                id="closeTime"
                type="time"
                required
                value={closeTime}
                onChange={(e) => setCloseTime(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="lunchStart">Almoço Início</Label>
              <Input
                id="lunchStart"
                type="time"
                value={lunchStart}
                onChange={(e) => setLunchStart(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="lunchEnd">Almoço Fim</Label>
              <Input
                id="lunchEnd"
                type="time"
                value={lunchEnd}
                onChange={(e) => setLunchEnd(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="slotStep">Grade (min)</Label>
              <select
                id="slotStep"
                value={slotIntervalMinutes}
                onChange={(e) => setSlotIntervalMinutes(Number(e.target.value))}
                className="border-input bg-card h-9 w-full rounded-md border px-3 text-sm"
              >
                <option value={15}>15 min</option>
                <option value={30}>30 min</option>
                <option value={45}>45 min</option>
                <option value={60}>60 min</option>
              </select>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-end">
        <Button
          type="submit"
          size="lg"
          disabled={isSaving}
          className="h-12 gap-2 rounded-xl px-6 font-bold"
        >
          {isSaving ? (
            <>
              <Loader2 className="size-4 animate-spin" />
              <span>Salvando...</span>
            </>
          ) : (
            <>
              <Save className="size-4" />
              <span>Salvar Todas as Configurações</span>
            </>
          )}
        </Button>
      </div>
    </form>
  );
}
