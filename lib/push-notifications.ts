import webpush from "web-push";
import {
  deletePushSubscriptionsByIds,
  getPushSubscriptionsByProfile,
} from "@/data/push-subscriptions";

export interface PushPayload {
  title: string;
  body: string;
  url: string;
  tag?: string;
}

const EXPIRED_SUBSCRIPTION_STATUS = [404, 410];
const NOTIFICATION_TTL_SECONDS = 60 * 60 * 12;

function getVapidDetails() {
  const publicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
  const privateKey = process.env.VAPID_PRIVATE_KEY;
  if (!publicKey || !privateKey) return null;
  return {
    subject: process.env.VAPID_SUBJECT || "mailto:contato@horacerta.app",
    publicKey,
    privateKey,
  };
}

export async function sendPushToProfile(
  profileId: string,
  payload: PushPayload,
): Promise<number> {
  const vapidDetails = getVapidDetails();
  if (!vapidDetails) return 0;

  const subscriptions = await getPushSubscriptionsByProfile(profileId);
  if (!subscriptions.length) return 0;

  const expiredIds: string[] = [];
  let deliveredCount = 0;

  await Promise.all(
    subscriptions.map(async (subscription) => {
      try {
        await webpush.sendNotification(
          {
            endpoint: subscription.endpoint,
            keys: { p256dh: subscription.p256dh, auth: subscription.auth },
          },
          JSON.stringify(payload),
          { vapidDetails, TTL: NOTIFICATION_TTL_SECONDS, urgency: "high" },
        );
        deliveredCount++;
      } catch (error) {
        const statusCode = (error as { statusCode?: number }).statusCode;
        if (statusCode && EXPIRED_SUBSCRIPTION_STATUS.includes(statusCode)) {
          expiredIds.push(subscription.id);
          return;
        }
        console.error("Falha ao enviar notificação push", statusCode);
      }
    }),
  );

  await deletePushSubscriptionsByIds(expiredIds);
  return deliveredCount;
}
