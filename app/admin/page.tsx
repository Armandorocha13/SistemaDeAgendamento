import { redirect } from "next/navigation";
import { getSessionAndProfile } from "@/lib/auth";
import { getAdminDashboardData } from "@/data/admin";
import { AdminDashboard } from "@/components/admin/admin-dashboard";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const { user, profile } = await getSessionAndProfile();

  if (!user || !profile) {
    redirect("/entrar");
  }

  if (profile.role !== "admin") {
    redirect("/painel");
  }

  const data = await getAdminDashboardData(user.id);

  return (
    <AdminDashboard
      professionals={data.professionals}
      settings={data.settings}
      monthRevenue={data.monthRevenue}
    />
  );
}
