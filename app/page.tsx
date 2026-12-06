import { getPublicShowcaseProfessionals } from "@/data/public";
import { VitrineClient } from "@/components/vitrine/vitrine-client";
import { cookies } from "next/headers";
import { BrandIntro } from "@/components/shared/brand-intro";
import { BRAND_INTRO_COOKIE } from "@/lib/constants";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [professionals, cookieStore] = await Promise.all([
    getPublicShowcaseProfessionals(),
    cookies(),
  ]);
  const shouldShowIntro = !cookieStore.has(BRAND_INTRO_COOKIE);

  return (
    <>
      {shouldShowIntro && <BrandIntro />}
      <VitrineClient professionals={professionals} />
    </>
  );
}
