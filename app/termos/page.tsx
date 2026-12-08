import type { Metadata } from "next";
import { APP_NAME } from "@/lib/constants";

export const metadata: Metadata = {
  title: `Termos de uso — ${APP_NAME}`,
  description: "Regras de uso do Hora Certa para profissionais e clientes.",
};

const UPDATED_AT = "5 de dezembro de 2026";

const SECTIONS: { title: string; body: string[] }[] = [
  {
    title: "O serviço",
    body: [
      "O Hora Certa oferece uma agenda online por link para profissionais de hora marcada e um jeito simples de o cliente marcar, trocar ou cancelar horários.",
    ],
  },
  {
    title: "Conta do profissional",
    body: [
      "Você é responsável pelas informações da sua conta e pela segurança da sua senha.",
      "O teste gratuito dura 7 dias, sem cartão. Depois, a assinatura é mensal e pode ser cancelada a qualquer momento, sem multa.",
    ],
  },
  {
    title: "Uso correto",
    body: [
      "Não use o sistema para spam, fraude ou para tentar acessar dados de outras pessoas.",
      "Podemos limitar ou suspender contas que prejudiquem o serviço ou outros usuários.",
    ],
  },
  {
    title: "Relação com o cliente final",
    body: [
      "O atendimento, o preço e as regras de cancelamento são do profissional. O Hora Certa só fornece a ferramenta de agendamento.",
    ],
  },
  {
    title: "Sinal de agendamento e regra das 24 horas",
    body: [
      "O profissional pode configurar, opcionalmente, a cobrança de sinal por Pix com geração de QR Code a cada agendamento.",
      "O cancelamento pelo link com direito à devolução do sinal só está disponível até 24 horas antes do procedimento. Com menos de 24 horas de antecedência, alterações e cancelamentos ficam bloqueados no sistema e exigem contato direto pelo WhatsApp do profissional.",
    ],
  },
  {
    title: "Disponibilidade",
    body: [
      "Trabalhamos para manter o serviço no ar, mas pode haver paradas para manutenção ou por falhas de terceiros.",
    ],
  },
  {
    title: "Mudanças",
    body: ["Podemos atualizar estes termos. Avisaremos pelo sistema quando a mudança for relevante."],
  },
];

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-3xl px-5 py-10">
      <h1 className="text-3xl font-extrabold tracking-tight">Termos de uso</h1>
      <p className="mt-2 text-sm text-muted-foreground">Atualizados em {UPDATED_AT}</p>
      <div className="mt-8 flex flex-col gap-8">
        {SECTIONS.map((section) => (
          <section key={section.title} className="flex flex-col gap-2">
            <h2 className="text-xl font-bold">{section.title}</h2>
            {section.body.map((paragraph) => (
              <p key={paragraph} className="leading-relaxed text-muted-foreground">
                {paragraph}
              </p>
            ))}
          </section>
        ))}
      </div>
    </div>
  );
}
