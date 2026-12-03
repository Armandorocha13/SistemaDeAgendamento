"use client";

import { useSyncExternalStore } from "react";

function subscribeToNothing() {
  return () => {};
}

export function useAppOrigin(): string {
  return useSyncExternalStore(
    subscribeToNothing,
    () => window.location.origin,
    () => process.env.NEXT_PUBLIC_APP_URL ?? "",
  );
}
