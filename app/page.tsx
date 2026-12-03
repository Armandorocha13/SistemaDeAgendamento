import { getPublicShowcaseProfessionals } from "@/data/public";
import { VitrineClient } from "@/components/vitrine/vitrine-client";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const professionals = await getPublicShowcaseProfessionals();

  return <VitrineClient professionals={professionals} />;
}
