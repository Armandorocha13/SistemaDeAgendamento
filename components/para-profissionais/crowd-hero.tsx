import Link from "next/link";
import { CrowdScene } from "@/components/shared/crowd-scene";
import { Button } from "@/components/ui/button";

const SIGNUP_HREF = "/entrar?modo=cadastro";
const LOGIN_HREF = "/entrar";

export function CrowdHero() {
  return (
    <CrowdScene ariaLabelledBy="crowd-hero-title">
      <p className="inline-flex items-center gap-2.5 text-xs font-bold tracking-[0.14em] text-muted-foreground uppercase">
        <span className="size-2 rounded-full bg-primary ring-4 ring-primary/15" />
        Para quem atende com hora marcada
      </p>
      <h1
        id="crowd-hero-title"
        className="mt-4 text-4xl leading-[1.05] font-extrabold tracking-tight text-foreground sm:text-6xl"
      >
        Clientes passando, <em className="text-primary not-italic">agenda cheia.</em>
      </h1>
      <p className="mx-auto mt-5 max-w-2xl text-base text-muted-foreground sm:text-lg">
        Mande seu link para quem precisa do seu serviço. A pessoa escolhe o
        horário sozinha, e o agendamento cai direto na sua agenda.
      </p>
      <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
        <Button asChild size="lg" className="h-13 rounded-xl px-7 text-base font-bold shadow-md">
          <Link href={SIGNUP_HREF}>Começar 7 dias grátis</Link>
        </Button>
        <Button
          asChild
          size="lg"
          variant="outline"
          className="h-13 rounded-xl bg-card/70 px-7 text-base font-semibold backdrop-blur"
        >
          <Link href={LOGIN_HREF}>Já tenho conta</Link>
        </Button>
      </div>
      <p className="mt-3 text-sm text-muted-foreground">
        7 dias grátis • sem cartão • sem fidelidade
      </p>
    </CrowdScene>
  );
}
