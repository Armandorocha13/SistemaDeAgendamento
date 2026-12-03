import type { Metadata } from "next";
import { getPlatformSettings } from "@/data/public";
import { ProfessionalsLanding } from "@/components/para-profissionais/professionals-landing";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Hora Certa para profissionais — agenda online por link",
  description:
    "Seus clientes marcam sozinhos pelo seu link de agendamento. Teste grátis por 7 dias.",
};

export default async function ParaProfissionaisPage() {
  const settings = await getPlatformSettings();
  return (
    <ProfessionalsLanding monthlyPriceInCents={settings.monthlyPriceInCents} />
  );
}
