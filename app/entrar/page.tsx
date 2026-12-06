import { redirect } from "next/navigation";
import { getSessionAndProfile, isGoogleAuthEnabled } from "@/lib/auth";
import { AuthPortal } from "@/components/auth/auth-portal";

export const dynamic = "force-dynamic";

export default async function EntrarPage({
  searchParams,
}: {
  searchParams: Promise<{ modo?: string }>;
}) {
  const { modo } = await searchParams;
  const { user, profile } = await getSessionAndProfile();

  if (profile) {
    redirect(profile.role === "admin" ? "/admin" : "/painel");
  }

  if (user) {
    redirect("/painel");
  }

  return (
    <AuthPortal
      initialMode={modo === "cadastro" ? "register" : "login"}
      isGoogleAuthEnabled={isGoogleAuthEnabled}
    />
  );
}
