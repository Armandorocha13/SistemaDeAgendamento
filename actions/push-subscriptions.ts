"use server";

import { z } from "zod";
import { protectedActionClient } from "@/lib/action-client";
import { sendPushToProfile } from "@/lib/push-notifications";
import {
  deletePushSubscriptionByEndpoint,
  upsertPushSubscription,
} from "@/data/push-subscriptions";

const endpointSchema = z.string().url().max(2048);

const savePushSubscriptionSchema = z.object({
  endpoint: endpointSchema,
  p256dh: z.string().min(10).max(512),
  auth: z.string().min(8).max(256),
});

export const savePushSubscriptionAction = protectedActionClient
  .inputSchema(savePushSubscriptionSchema)
  .action(async ({ parsedInput, ctx }) => {
    await upsertPushSubscription({ profileId: ctx.profile.id, ...parsedInput });
    return { ok: true };
  });

export const removePushSubscriptionAction = protectedActionClient
  .inputSchema(z.object({ endpoint: endpointSchema }))
  .action(async ({ parsedInput, ctx }) => {
    await deletePushSubscriptionByEndpoint(ctx.profile.id, parsedInput.endpoint);
    return { ok: true };
  });

export const sendTestPushAction = protectedActionClient.action(async ({ ctx }) => {
  const deliveredCount = await sendPushToProfile(ctx.profile.id, {
    title: "Avisos ativados ✅",
    body: "É assim que você vai saber de cada novo agendamento.",
    url: "/painel",
    tag: "teste",
  });
  if (deliveredCount === 0) {
    throw new Error("Não conseguimos enviar o teste. Ative os avisos de novo neste aparelho.");
  }
  return { deliveredCount };
});
