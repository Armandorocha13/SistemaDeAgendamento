"use client";

import { useState } from "react";
import { useAction } from "next-safe-action/hooks";
import { Bell, BellOff, BellRing, Share, ShieldAlert, Smartphone } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  removePushSubscriptionAction,
  savePushSubscriptionAction,
  sendTestPushAction,
} from "@/actions/push-subscriptions";
import { type PushStatus, usePushNotifications } from "@/hooks/use-push-notifications";

interface PushNotificationsCardProps {
  isPromptOnly?: boolean;
}

const PROMPT_STATUSES: PushStatus[] = ["off", "needs-install"];
const HIDDEN_STATUSES: PushStatus[] = ["checking", "not-configured"];

export function PushNotificationsCard({ isPromptOnly = false }: PushNotificationsCardProps) {
  const { status, setStatus, subscribe, unsubscribe } = usePushNotifications();
  const [isWorking, setIsWorking] = useState(false);

  const { executeAsync: saveSubscription } = useAction(savePushSubscriptionAction);
  const { executeAsync: removeSubscription } = useAction(removePushSubscriptionAction);
  const { execute: sendTest, isExecuting: isSendingTest } = useAction(sendTestPushAction, {
    onSuccess: () => toast.success("Teste enviado! Confira a notificação."),
    onError: ({ error }) =>
      toast.error(error.serverError ?? "Não foi possível enviar o teste."),
  });

  if (HIDDEN_STATUSES.includes(status)) return null;
  if (isPromptOnly && !PROMPT_STATUSES.includes(status)) return null;

  async function handleEnable() {
    setIsWorking(true);
    try {
      const keys = await subscribe();
      if (!keys) {
        toast.error("Você precisa permitir as notificações para receber os avisos.");
        return;
      }
      const result = await saveSubscription(keys);
      if (!result?.data?.ok) {
        toast.error("Não foi possível salvar. Tente de novo.");
        return;
      }
      setStatus("on");
      toast.success("Pronto! Você vai ser avisado de cada novo agendamento.");
      sendTest();
    } catch {
      toast.error("Não foi possível ativar neste aparelho.");
    } finally {
      setIsWorking(false);
    }
  }

  async function handleDisable() {
    setIsWorking(true);
    try {
      const endpoint = await unsubscribe();
      if (endpoint) await removeSubscription({ endpoint });
      setStatus("off");
      toast.success("Avisos desativados neste aparelho.");
    } catch {
      toast.error("Não foi possível desativar.");
    } finally {
      setIsWorking(false);
    }
  }

  return (
    <Card className="gap-4 rounded-2xl p-5 shadow-xs">
      <div className="space-y-1">
        <h2 className="flex items-center gap-2 text-base font-extrabold text-foreground">
          {status === "on" ? (
            <BellRing className="size-5 text-primary" />
          ) : (
            <Bell className="size-5 text-primary" />
          )}
          Avisos de agendamento no celular
        </h2>
        <p className="text-sm text-muted-foreground">
          {status === "on"
            ? "Ativado neste aparelho. Você recebe um aviso quando um cliente agenda, remarca ou cancela."
            : "Receba um aviso na hora, mesmo com o site fechado, sempre que um cliente agendar, remarcar ou cancelar."}
        </p>
      </div>

      {status === "off" && (
        <Button
          type="button"
          onClick={handleEnable}
          disabled={isWorking}
          className="h-11 rounded-xl font-bold"
        >
          <Bell className="size-4" />
          <span>{isWorking ? "Ativando..." : "Ativar avisos neste aparelho"}</span>
        </Button>
      )}

      {status === "on" && (
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => sendTest()}
            disabled={isSendingTest}
            className="h-11 rounded-xl font-semibold"
          >
            <BellRing className="size-4 text-primary" />
            <span>{isSendingTest ? "Enviando..." : "Enviar aviso de teste"}</span>
          </Button>
          <Button
            type="button"
            variant="ghost"
            onClick={handleDisable}
            disabled={isWorking}
            className="h-11 rounded-xl font-semibold text-muted-foreground"
          >
            <BellOff className="size-4" />
            <span>Desativar neste aparelho</span>
          </Button>
        </div>
      )}

      {status === "needs-install" && (
        <div className="space-y-2 rounded-xl bg-muted p-4 text-sm text-foreground">
          <p className="flex items-center gap-2 font-bold">
            <Smartphone className="size-4 text-primary" />
            No iPhone, falta um passo:
          </p>
          <ol className="list-decimal space-y-1 pl-5 text-muted-foreground">
            <li>
              No Safari, toque em <Share className="inline size-4 align-text-bottom" />{" "}
              Compartilhar.
            </li>
            <li>Escolha &quot;Adicionar à Tela de Início&quot;.</li>
            <li>Abra o Hora Certa pelo ícone novo e ative os avisos aqui.</li>
          </ol>
        </div>
      )}

      {status === "blocked" && (
        <p className="flex gap-2 rounded-xl bg-muted p-4 text-sm text-muted-foreground">
          <ShieldAlert className="size-4 shrink-0 text-destructive" />
          As notificações estão bloqueadas neste navegador. Libere nas
          configurações do site (no cadeado ao lado do endereço) e recarregue a página.
        </p>
      )}

      {status === "unsupported" && (
        <p className="rounded-xl bg-muted p-4 text-sm text-muted-foreground">
          Este navegador não aceita avisos. No Android, use o Chrome. No iPhone,
          use o Safari e adicione o Hora Certa à Tela de Início.
        </p>
      )}
    </Card>
  );
}
