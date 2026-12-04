import { withRlsContext } from "@/lib/prisma";

const SYSTEM_CONTEXT = { role: "sistema" } as const;

export interface StoredPushSubscription {
  id: string;
  endpoint: string;
  p256dh: string;
  auth: string;
}

export async function getPushSubscriptionsByProfile(
  profileId: string,
): Promise<StoredPushSubscription[]> {
  return withRlsContext(SYSTEM_CONTEXT, (tx) =>
    tx.pushSubscription.findMany({
      where: { profileId },
      select: { id: true, endpoint: true, p256dh: true, auth: true },
    }),
  );
}

export async function upsertPushSubscription(params: {
  profileId: string;
  endpoint: string;
  p256dh: string;
  auth: string;
}) {
  const { profileId, endpoint, p256dh, auth } = params;
  return withRlsContext(SYSTEM_CONTEXT, (tx) =>
    tx.pushSubscription.upsert({
      where: { endpoint },
      create: { profileId, endpoint, p256dh, auth },
      update: { profileId, p256dh, auth },
    }),
  );
}

export async function deletePushSubscriptionByEndpoint(
  profileId: string,
  endpoint: string,
) {
  return withRlsContext(SYSTEM_CONTEXT, (tx) =>
    tx.pushSubscription.deleteMany({
      where: { profileId, endpoint },
    }),
  );
}

export async function deletePushSubscriptionsByIds(ids: string[]) {
  if (!ids.length) return;
  await withRlsContext(SYSTEM_CONTEXT, (tx) =>
    tx.pushSubscription.deleteMany({ where: { id: { in: ids } } }),
  );
}
