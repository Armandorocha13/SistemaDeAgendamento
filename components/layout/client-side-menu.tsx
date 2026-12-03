"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CalendarCheck, CalendarPlus, Menu, Store } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

const CLIENT_MENU_ITEMS = [
  {
    href: "/",
    title: "Quero agendar",
    description: "Encontre um lugar e marque seu horário",
    icon: CalendarPlus,
    isActive: (pathname: string) =>
      pathname === "/" || pathname.startsWith("/espaco"),
  },
  {
    href: "/meus-horarios",
    title: "Meus horários agendados",
    description: "Veja ou cancele seus horários",
    icon: CalendarCheck,
    isActive: (pathname: string) => pathname.startsWith("/meus-horarios"),
  },
];

const PROFESSIONAL_MENU_ITEM = {
  href: "/entrar",
  title: "Sou Profissional — Cadastro / Login",
  description: "Crie sua conta ou entre no seu painel",
  icon: Store,
  isActive: (pathname: string) => pathname.startsWith("/entrar"),
};

type MenuItem = (typeof CLIENT_MENU_ITEMS)[number];

function SideMenuLink({ item, pathname }: { item: MenuItem; pathname: string }) {
  const Icon = item.icon;
  const isActive = item.isActive(pathname);

  return (
    <SheetClose asChild>
      <Link
        href={item.href}
        aria-current={isActive ? "page" : undefined}
        className={cn(
          "flex items-center gap-3.5 rounded-2xl border-2 p-4 transition-colors outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50",
          isActive
            ? "border-primary bg-sage-surface"
            : "border-border bg-card hover:border-primary/50",
        )}
      >
        <span
          className={cn(
            "flex size-11 shrink-0 items-center justify-center rounded-xl",
            isActive
              ? "bg-primary text-primary-foreground"
              : "bg-accent text-accent-foreground",
          )}
        >
          <Icon className="size-5" />
        </span>
        <span className="min-w-0">
          <span className="block text-base font-bold text-foreground">
            {item.title}
          </span>
          <span className="block text-sm text-muted-foreground">
            {item.description}
          </span>
        </span>
      </Link>
    </SheetClose>
  );
}

export function ClientSideMenu() {
  const pathname = usePathname();

  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button
          variant="outline"
          className="h-11 gap-2 rounded-xl px-4 text-base font-bold"
        >
          <Menu className="size-5" />
          <span>Menu</span>
        </Button>
      </SheetTrigger>
      <SheetContent side="right" className="w-[85%] gap-0 bg-background sm:max-w-sm">
        <SheetHeader className="border-b p-5">
          <SheetTitle className="text-xl font-extrabold">Menu</SheetTitle>
          <SheetDescription className="text-base">
            O que você quer fazer?
          </SheetDescription>
        </SheetHeader>

        <nav className="flex flex-1 flex-col gap-3 p-5">
          {CLIENT_MENU_ITEMS.map((item) => (
            <SideMenuLink key={item.href} item={item} pathname={pathname} />
          ))}

          <div className="mt-auto space-y-3 border-t pt-5">
            <p className="text-sm font-semibold text-muted-foreground">
              Para profissionais
            </p>
            <SideMenuLink item={PROFESSIONAL_MENU_ITEM} pathname={pathname} />
            <SheetClose asChild>
              <Link
                href="/para-profissionais"
                className="block rounded-xl px-2 py-1.5 text-sm font-semibold text-primary underline-offset-4 hover:underline"
              >
                Conheça o Hora Certa para profissionais
              </Link>
            </SheetClose>
          </div>
        </nav>
      </SheetContent>
    </Sheet>
  );
}
