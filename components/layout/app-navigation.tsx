"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  CalendarCheck,
  LayoutDashboard,
  LogOut,
  ShieldCheck,
  Store,
} from "lucide-react";
import { toast } from "sonner";
import { BrandLogo } from "./brand-logo";
import { ClientSideMenu } from "./client-side-menu";
import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";
import { cn } from "@/lib/utils";

interface AppNavigationProps {
  userProfile: {
    role: "admin" | "profissional";
    studioName: string;
    fullName: string;
  } | null;
}

export function AppNavigation({ userProfile }: AppNavigationProps) {
  const pathname = usePathname();
  const router = useRouter();
  const isAdmin = userProfile?.role === "admin";
  const isMyBookingsPage = pathname.startsWith("/meus-horarios");
  const isBookingFlow = pathname.startsWith("/espaco");

  async function handleSignOut() {
    await authClient.signOut();
    toast.success("Sessão encerrada.");
    router.push("/");
    router.refresh();
  }

  const professionalLinks = userProfile
    ? [
        {
          href: "/",
          label: "Vitrine",
          icon: Store,
          active: pathname === "/" || isBookingFlow,
        },
        {
          href: "/meus-horarios",
          label: "Meus Horários",
          icon: CalendarCheck,
          active: isMyBookingsPage,
        },
        {
          href: "/painel",
          label: "Meu Painel",
          icon: LayoutDashboard,
          active: pathname.startsWith("/painel"),
        },
        ...(isAdmin
          ? [
              {
                href: "/admin",
                label: "Admin",
                icon: ShieldCheck,
                active: pathname.startsWith("/admin"),
              },
            ]
          : []),
      ]
    : [];

  return (
    <>
      <header className="sticky top-0 z-40 border-b bg-card/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 md:px-6">
          <BrandLogo compact />

          <div className="flex items-center gap-1.5">
            {userProfile ? (
              <>
                <nav className="hidden items-center gap-1.5 md:flex">
                  {professionalLinks.map((item) => {
                    const Icon = item.icon;
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        className={cn(
                          "inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold transition-colors",
                          item.active
                            ? "bg-accent text-accent-foreground"
                            : "text-muted-foreground hover:bg-secondary hover:text-foreground",
                        )}
                      >
                        <Icon className="size-4" />
                        <span>{item.label}</span>
                      </Link>
                    );
                  })}
                </nav>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleSignOut}
                  className="text-muted-foreground hover:text-destructive"
                >
                  <LogOut className="size-4" />
                  <span>Sair</span>
                </Button>
              </>
            ) : (
              <ClientSideMenu />
            )}
          </div>
        </div>
      </header>

      {userProfile && !isBookingFlow && (
        <nav className="fixed inset-x-0 bottom-0 z-40 border-t bg-card/95 backdrop-blur md:hidden">
          <div
            className={cn(
              "mx-auto grid h-16 max-w-lg",
              isAdmin ? "grid-cols-4" : "grid-cols-3",
            )}
          >
            {professionalLinks.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "flex flex-col items-center justify-center gap-1 text-xs font-semibold transition-colors",
                    item.active ? "text-primary" : "text-muted-foreground",
                  )}
                >
                  <Icon className="size-5" />
                  <span className="truncate">{item.label}</span>
                </Link>
              );
            })}
          </div>
        </nav>
      )}
    </>
  );
}
