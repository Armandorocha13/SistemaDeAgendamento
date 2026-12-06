import type { Metadata } from "next";
import { APP_NAME } from "@/lib/constants";

export const metadata: Metadata = {
  title: `Política de privacidade — ${APP_NAME}`,
  description: "Como o Hora Certa trata os dados de profissionais e clientes (LGPD).",
};

const UPDATED_AT = "5 de dezembro de 2026";

const SECTIONS: { title: string; body: string[] }[] = [
  {
    title: "Quais dados coletamos",
    body: [
      "Profissionais: nome, e-mail, telefone, nome do espaço, serviços, horários e dados de assinatura.",
      "Clientes: nome e WhatsApp informados ao agendar, além dos horários marcados.",
      "Técnicos: endereço IP (apenas para limitar abusos, guardado de forma irreversível) e inscrição de avisos no navegador, quando você permite.",
    ],
  },
  {
    title: "Para que usamos",
    body: [
      "Para criar e mostrar a agenda, confirmar, remarcar e lembrar horários, e cobrar a assinatura.",
      "Não vendemos seus dados e não os usamos para publicidade de terceiros.",
    ],
  },
  {
    title: "Com quem compartilhamos",
    body: [
      "Apenas com serviços necessários para o sistema funcionar: hospedagem (Vercel), banco de dados (Neon) e pagamentos (Stripe).",
      "O profissional escolhido vê o nome e o WhatsApp do cliente que agendou com ele.",
    ],
  },
  {
    title: "Seus direitos (LGPD)",
    body: [
      "Você pode pedir acesso, correção, portabilidade ou exclusão dos seus dados, e revogar consentimentos.",
      "Para exercer qualquer direito, escreva para o contato abaixo. Respondemos em até 15 dias.",
    ],
  },
  {
    title: "Segurança e guarda",
    body: [
      "Os dados ficam em banco com isolamento por linha e conexão criptografada. O link do cliente é assinado e só abre o próprio horário.",
      "Guardamos os dados enquanto a conta existir. Após a exclusão, removemos os dados em até 30 dias, exceto o que a lei exigir guardar.",
    ],
  },
  {
    title: "Contato",
    body: ["Dúvidas ou pedidos: privacidade@horacertaapp.vercel.app."],
  },
];

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-3xl px-5 py-10">
      <h1 className="text-3xl font-extrabold tracking-tight">Política de privacidade</h1>
      <p className="mt-2 text-sm text-muted-foreground">Atualizada em {UPDATED_AT}</p>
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
