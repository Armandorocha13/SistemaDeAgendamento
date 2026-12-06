import Link from "next/link";
import {
  BellRing,
  CalendarCheck,
  Check,
  HandCoins,
  Link2,
  Share2,
  Sparkles,
  Store,
  Users,
  UsersRound,
} from "lucide-react";
import { CrowdHero } from "./crowd-hero";
import { ScrollEffects } from "@/components/shared/scroll-effects";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { formatCurrency } from "@/lib/format";

const SIGNUP_HREF = "/entrar?modo=cadastro";
const LOGIN_HREF = "/entrar";

const BENEFITS = [
  {
    icon: Link2,
    title: "Seu link de agendamento",
    description:
      "Coloque na bio do Instagram ou mande no WhatsApp. O cliente abre e já vê seus horários livres.",
  },
  {
    icon: CalendarCheck,
    title: "Agenda sempre organizada",
    description:
      "Horários ocupados somem sozinhos. Você ainda pode bloquear dias, marcar encaixes e anotar atendimentos.",
  },
  {
    icon: BellRing,
    title: "Lembrete na véspera",
    description:
      "Um toque e o cliente recebe no WhatsApp o lembrete com dia, hora e endereço. Menos faltas.",
  },
  {
    icon: HandCoins,
    title: "Sinal por Pix, se quiser",
    description:
      "Peça um valor adiantado para garantir o horário. Você escolhe a porcentagem ou um valor fixo.",
  },
  {
    icon: UsersRound,
    title: "Equipe com agenda própria",
    description:
      "Cadastre quem atende com você. Cada pessoa tem dias e horários próprios, e o cliente escolhe com quem marcar.",
  },
  {
    icon: Store,
    title: "Para qualquer ramo",
    description:
      "Unhas, barbearia, cílios, estética, massagem, aulas… Se tem hora marcada, funciona.",
  },
];

const STEPS = [
  {
    icon: Sparkles,
    title: "Crie sua conta",
    description: "Cadastre seus serviços, preços e horários de atendimento.",
  },
  {
    icon: Share2,
    title: "Compartilhe seu link",
    description: "Mande para seus clientes e coloque no Instagram.",
  },
  {
    icon: CalendarCheck,
    title: "Receba agendamentos",
    description: "Os horários entram direto na sua agenda, sem troca de mensagens.",
  },
];

const PLAN_FEATURES = [
  "Link de agendamento ilimitado",
  "Agenda, bloqueios e encaixes",
  "Lembretes e confirmação pelo WhatsApp",
  "Sinal por Pix opcional",
  "Equipe com agenda para cada profissional",
  "Clientes, anotações e caixa",
];

const FAQ = [
  {
    question: "Eu ou meus clientes precisamos baixar algum aplicativo?",
    answer:
      "Não. Tudo funciona pelo navegador do celular ou do computador. O cliente só informa nome e WhatsApp.",
  },
  {
    question: "Como funciona o teste grátis?",
    answer:
      "Você usa tudo por 7 dias sem pagar nada e sem cadastrar cartão. Depois, é só renovar por Pix para continuar.",
  },
  {
    question: "Como eu pago a mensalidade?",
    answer:
      "Por Pix, uma vez por mês. O painel avisa alguns dias antes de vencer e mostra a chave para pagamento.",
  },
  {
    question: "Posso cancelar quando quiser?",
    answer:
      "Pode. Não existe fidelidade: se não renovar, sua página sai do ar até você voltar.",
  },
  {
    question: "Funciona para o meu tipo de negócio?",
    answer:
      "Se você atende com hora marcada, sim. Você escreve o seu ramo e cadastra os serviços do seu jeito.",
  },
];

function SignupButtons() {
  return (
    <div className="flex flex-col gap-3 sm:flex-row">
      <Button
        asChild
        size="lg"
        className="h-14 rounded-xl bg-brand-highlight px-7 text-base font-bold text-brand-tile hover:bg-brand-highlight/90"
      >
        <Link href={SIGNUP_HREF}>Começar 7 dias grátis</Link>
      </Button>
      <Button
        asChild
        size="lg"
        variant="outline"
        className="h-14 rounded-xl border-primary-foreground/40 bg-transparent px-7 text-base font-semibold text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground"
      >
        <Link href={LOGIN_HREF}>Já tenho conta</Link>
      </Button>
    </div>
  );
}

export function ProfessionalsLanding({
  monthlyPriceInCents,
}: {
  monthlyPriceInCents: number;
}) {
  return (
    <div className="mx-auto max-w-5xl space-y-16 pb-8">
      <ScrollEffects />
      <CrowdHero />

      <section className="space-y-6">
        <h2 data-split className="text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
          Tudo o que você precisa para atender melhor
        </h2>
        <div data-stagger className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {BENEFITS.map((benefit) => {
            const Icon = benefit.icon;
            return (
              <Card key={benefit.title} className="gap-3 rounded-2xl p-5 shadow-xs">
                <span className="flex size-12 items-center justify-center rounded-xl bg-accent text-accent-foreground">
                  <Icon className="size-6" />
                </span>
                <h3 className="text-lg font-bold text-foreground">
                  {benefit.title}
                </h3>
                <p className="text-sm text-muted-foreground">
                  {benefit.description}
                </p>
              </Card>
            );
          })}
        </div>
      </section>

      <section className="space-y-6">
        <h2 data-split className="text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
          Comece em 3 passos
        </h2>
        <ol data-stagger className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {STEPS.map((step, index) => {
            const Icon = step.icon;
            return (
              <li
                key={step.title}
                className="flex items-start gap-4 rounded-2xl border bg-card p-5 shadow-xs"
              >
                <span className="relative flex size-12 shrink-0 items-center justify-center rounded-xl bg-sage-surface text-sage-text">
                  <Icon className="size-6" />
                  <span className="absolute -top-1.5 -right-1.5 flex size-6 items-center justify-center rounded-full bg-brand-highlight text-xs font-bold text-brand-tile">
                    {index + 1}
                  </span>
                </span>
                <span className="space-y-1">
                  <span className="block text-base font-bold text-foreground">
                    {step.title}
                  </span>
                  <span className="block text-sm text-muted-foreground">
                    {step.description}
                  </span>
                </span>
              </li>
            );
          })}
        </ol>
      </section>

      <section className="grid grid-cols-1 items-center gap-8 lg:grid-cols-2">
        <div className="space-y-3">
          <h2 data-split className="text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
            Um plano só, sem surpresa
          </h2>
          <p className="text-base text-muted-foreground">
            Teste tudo por 7 dias. Se gostar, continue pagando por Pix uma vez
            por mês. Se não renovar, sua página só sai do ar — nenhuma cobrança
            automática.
          </p>
        </div>
        <Card data-reveal className="gap-5 rounded-3xl border-2 border-primary p-6 shadow-md sm:p-8">
          <div>
            <p className="text-sm font-bold text-primary uppercase">Plano mensal</p>
            <p className="mt-1 text-4xl font-extrabold text-foreground">
              <span data-count-to={monthlyPriceInCents / 100}>
                {formatCurrency(monthlyPriceInCents)}
              </span>
              <span className="text-base font-semibold text-muted-foreground">
                {" "}
                /mês
              </span>
            </p>
            <p className="text-sm text-muted-foreground">
              Pagamento por Pix • 7 dias grátis para começar
            </p>
          </div>
          <ul className="space-y-2.5">
            {PLAN_FEATURES.map((feature) => (
              <li key={feature} className="flex items-center gap-2.5 text-base">
                <Check className="size-5 shrink-0 text-primary" />
                <span>{feature}</span>
              </li>
            ))}
          </ul>
          <Button asChild size="lg" className="h-14 rounded-xl text-base font-bold">
            <Link href={SIGNUP_HREF}>Criar minha conta grátis</Link>
          </Button>
        </Card>
      </section>

      <section className="space-y-6">
        <h2 data-split className="text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
          Perguntas frequentes
        </h2>
        <div data-stagger className="space-y-3">
          {FAQ.map((item) => (
            <details
              key={item.question}
              className="group rounded-2xl border bg-card p-5 shadow-xs"
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-base font-bold text-foreground">
                {item.question}
                <span className="text-xl text-primary transition-transform group-open:rotate-45">
                  +
                </span>
              </summary>
              <p className="mt-3 text-base text-muted-foreground">{item.answer}</p>
            </details>
          ))}
        </div>
      </section>

      <section data-scrub-scale className="space-y-5 rounded-3xl bg-brand-tile px-6 py-10 text-center text-primary-foreground sm:px-12">
        <Users data-cta-item className="mx-auto size-10 text-brand-highlight" />
        <h2 data-cta-item className="text-2xl font-extrabold tracking-tight sm:text-3xl">
          Pronto para parar de anotar horário no papel?
        </h2>
        <div data-cta-item className="flex justify-center">
          <SignupButtons />
        </div>
      </section>
    </div>
  );
}
