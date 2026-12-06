"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAction } from "next-safe-action/hooks";
import { Loader2, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { completeGoogleOnboardingAction } from "@/actions/auth";
import {
  BUSINESS_FIELD_HINT,
  BUSINESS_FIELD_PLACEHOLDER,
  BUSINESS_FIELD_QUESTION,
} from "@/lib/constants";
import { formatWhatsappMask } from "@/lib/format";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function CompleteProfileForm({
  userName,
  userEmail,
}: {
  userName: string;
  userEmail: string;
}) {
  const router = useRouter();
  const [fullName, setFullName] = useState(userName);
  const [studioName, setStudioName] = useState("");
  const [category, setCategory] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [neighborhood, setNeighborhood] = useState("");
  const [city, setCity] = useState("");
  const [address, setAddress] = useState("");

  const { execute: completeOnboarding, isExecuting } = useAction(
    completeGoogleOnboardingAction,
    {
      onSuccess: () => {
        toast.success("Espaço criado! Você ganhou 7 dias de teste grátis.");
        router.refresh();
      },
      onError: ({ error }) => {
        const msg =
          error.validationErrors?.whatsapp?._errors?.[0] ||
          error.validationErrors?.category?._errors?.[0] ||
          error.validationErrors?._errors?.[0] ||
          error.serverError ||
          "Não foi possível concluir seu cadastro.";
        toast.error(msg);
      },
    },
  );

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    completeOnboarding({
      fullName,
      studioName,
      category,
      whatsapp,
      neighborhood,
      city,
      address,
    });
  }

  return (
    <div className="mx-auto max-w-xl py-4">
      <Card className="rounded-2xl border bg-card shadow-xs">
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <CardTitle className="flex items-center gap-2 text-lg font-extrabold">
              <Sparkles className="size-5 text-primary" />
              <span>Complete os dados do seu espaço</span>
            </CardTitle>
            <Badge
              variant="outline"
              className="border-sage/40 bg-sage-surface text-sage-text font-bold"
            >
              7 dias de teste grátis
            </Badge>
          </div>
          <p className="text-xs text-muted-foreground">
            Conectado como <strong>{userEmail}</strong>. Falta só preencher estes
            dados para aparecer na vitrine e abrir sua agenda.
          </p>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="onboardFullName">Seu Nome Completo</Label>
                <Input
                  id="onboardFullName"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="h-10 rounded-xl"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="onboardStudioName">Nome do Espaço / Estúdio</Label>
                <Input
                  id="onboardStudioName"
                  required
                  value={studioName}
                  onChange={(e) => setStudioName(e.target.value)}
                  placeholder="Ex.: Studio Aline Nails"
                  className="h-10 rounded-xl"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="onboardCategory">{BUSINESS_FIELD_QUESTION}</Label>
                <Input
                  id="onboardCategory"
                  required
                  maxLength={60}
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  placeholder={BUSINESS_FIELD_PLACEHOLDER}
                  aria-describedby="onboard-category-hint"
                  className="h-10 rounded-xl"
                />
                <p id="onboard-category-hint" className="text-xs text-muted-foreground">
                  {BUSINESS_FIELD_HINT}
                </p>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="onboardWhatsapp">WhatsApp Comercial</Label>
                <Input
                  id="onboardWhatsapp"
                  required
                  inputMode="tel"
                  value={whatsapp}
                  onChange={(e) =>
                    setWhatsapp(formatWhatsappMask(e.target.value))
                  }
                  placeholder="(11) 99999-9999"
                  className="h-10 rounded-xl"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="onboardNeighborhood">Bairro</Label>
                <Input
                  id="onboardNeighborhood"
                  required
                  value={neighborhood}
                  onChange={(e) => setNeighborhood(e.target.value)}
                  placeholder="Ex.: Centro"
                  className="h-10 rounded-xl"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="onboardCity">Cidade</Label>
                <Input
                  id="onboardCity"
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="Ex.: São Paulo"
                  className="h-10 rounded-xl"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="onboardAddress">Endereço (opcional)</Label>
              <Input
                id="onboardAddress"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Rua, número e sala"
                className="h-10 rounded-xl"
              />
            </div>

            <Button
              type="submit"
              size="lg"
              disabled={isExecuting}
              className="h-12 w-full rounded-xl font-bold"
            >
              {isExecuting ? (
                <>
                  <Loader2 className="size-4 animate-spin" />
                  <span>Finalizando cadastro...</span>
                </>
              ) : (
                <span>Ativar Teste Grátis de 7 Dias</span>
              )}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
