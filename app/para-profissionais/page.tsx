import type { Metadata } from "next";
import { getPlatformSettings } from "@/data/public";
import { ProfessionalsLanding } from "@/components/para-profissionais/professionals-landing";
import { cookies } from "next/headers";
import { BrandIntro } from "@/components/shared/brand-intro";
import { BRAND_INTRO_COOKIE } from "@/lib/constants";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Hora Certa para profissionais — agenda online por link",
  description:
    "Seus clientes marcam sozinhos pelo seu link de agendamento. Teste grátis por 7 dias.",
};

export default async function ParaProfissionaisPage() {
  const [settings, cookieStore] = await Promise.all([
    getPlatformSettings(),
    cookies(),
  ]);
  const shouldShowIntro = !cookieStore.has(BRAND_INTRO_COOKIE);

  return (
    <>
      {shouldShowIntro && <BrandIntro />}
      <ProfessionalsLanding monthlyPriceInCents={settings.monthlyPriceInCents} />
    </>
  );
}
