import { prisma } from "@/lib/prisma";

export interface StoredPushSubscription {
  id: string;
  endpoint: string;
  p256dh: string;
  auth: string;
}

export async function getPushSubscriptionsByProfile(
  profileId: string,
): Promise<StoredPushSubscription[]> {
  return prisma.pushSubscription.findMany({
    where: { profileId },
    select: { id: true, endpoint: true, p256dh: true, auth: true },
  });
}

export async function upsertPushSubscription(params: {
  profileId: string;
  endpoint: string;
  p256dh: string;
  auth: string;
}) {
  const { profileId, endpoint, p256dh, auth } = params;
  return prisma.pushSubscription.upsert({
    where: { endpoint },
    create: { profileId, endpoint, p256dh, auth },
    update: { profileId, p256dh, auth },
  });
}

export async function deletePushSubscriptionByEndpoint(
  profileId: string,
  endpoint: string,
) {
  return prisma.pushSubscription.deleteMany({
    where: { profileId, endpoint },
  });
}

export async function deletePushSubscriptionsByIds(ids: string[]) {
  if (!ids.length) return;
  await prisma.pushSubscription.deleteMany({ where: { id: { in: ids } } });
}
