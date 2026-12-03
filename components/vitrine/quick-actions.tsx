"use client";

import { useRef } from "react";
import Link from "next/link";
import { CalendarCheck, ChevronRight, Link2, Store } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

const actionCardClassName =
  "flex w-full items-center gap-4 rounded-2xl border-2 bg-card p-4 text-left shadow-xs transition-colors outline-none hover:border-primary/50 focus-visible:ring-[3px] focus-visible:ring-ring/50";

function ActionCardContent({
  icon: Icon,
  title,
  description,
}: {
  icon: typeof CalendarCheck;
  title: string;
  description: string;
}) {
  return (
    <>
      <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-accent text-accent-foreground">
        <Icon className="size-6" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-base font-bold text-foreground">
          {title}
        </span>
        <span className="block text-sm text-muted-foreground">
          {description}
        </span>
      </span>
      <ChevronRight className="size-5 shrink-0 text-muted-foreground" />
    </>
  );
}

export function QuickActions({
  onSearchByName,
}: {
  onSearchByName: () => void;
}) {
  const shouldFocusSearchRef = useRef(false);

  function handleDialogCloseAutoFocus(event: Event) {
    if (!shouldFocusSearchRef.current) return;
    event.preventDefault();
    shouldFocusSearchRef.current = false;
    onSearchByName();
  }

  return (
    <section aria-label="Atalhos" className="space-y-3">
      <Link href="/meus-horarios" className={actionCardClassName}>
        <ActionCardContent
          icon={CalendarCheck}
          title="Já tenho horário marcado"
          description="Ver ou cancelar meus horários"
        />
      </Link>

      <Dialog>
        <DialogTrigger asChild>
          <button type="button" className={actionCardClassName}>
            <ActionCardContent
              icon={Link2}
              title="Recebi o link de um profissional"
              description="Veja como agendar por ele"
            />
          </button>
        </DialogTrigger>
        <DialogContent
          className="rounded-2xl"
          onCloseAutoFocus={handleDialogCloseAutoFocus}
        >
          <DialogHeader className="text-left">
            <DialogTitle className="text-xl font-extrabold">
              Agende pelo link do profissional
            </DialogTitle>
            <DialogDescription className="text-base">
              Abra o link que o profissional te mandou pelo WhatsApp ou
              Instagram. Ele leva direto para os serviços e horários livres
              dele.
            </DialogDescription>
          </DialogHeader>
          <p className="text-base text-foreground">
            Não encontrou o link? Você também pode buscar pelo nome do lugar.
          </p>
          <DialogFooter className="gap-2">
            <DialogClose asChild>
              <Button
                size="lg"
                onClick={() => {
                  shouldFocusSearchRef.current = true;
                }}
                className="h-12 rounded-xl text-base font-bold"
              >
                Buscar pelo nome
              </Button>
            </DialogClose>
            <DialogClose asChild>
              <Button
                size="lg"
                variant="outline"
                className="h-12 rounded-xl text-base"
              >
                Entendi
              </Button>
            </DialogClose>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Link
        href="/entrar"
        className="flex items-center justify-center gap-2 rounded-xl py-3 text-sm font-semibold text-muted-foreground transition-colors hover:text-foreground"
      >
        <Store className="size-4" />
        <span>Sou profissional — cadastro / login</span>
      </Link>
    </section>
  );
}
