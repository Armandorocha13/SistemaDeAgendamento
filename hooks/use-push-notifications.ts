"use client";

import { useCallback, useEffect, useState } from "react";

export type PushStatus =
  | "checking"
  | "not-configured"
  | "unsupported"
  | "needs-install"
  | "blocked"
  | "off"
  | "on";

export interface PushSubscriptionKeys {
  endpoint: string;
  p256dh: string;
  auth: string;
}

const SERVICE_WORKER_PATH = "/sw.js";
const VAPID_PUBLIC_KEY = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY ?? "";

function base64UrlToUint8Array(value: string) {
  const padding = "=".repeat((4 - (value.length % 4)) % 4);
  const base64 = (value + padding).replace(/-/g, "+").replace(/_/g, "/");
  const raw = window.atob(base64);
  return Uint8Array.from(raw, (char) => char.charCodeAt(0));
}

function isIosDevice() {
  return /iphone|ipad|ipod/i.test(window.navigator.userAgent);
}

function isStandaloneApp() {
  const navigatorWithStandalone = window.navigator as Navigator & { standalone?: boolean };
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    navigatorWithStandalone.standalone === true
  );
}

function isPushSupported() {
  return (
    "serviceWorker" in window.navigator &&
    "PushManager" in window &&
    "Notification" in window
  );
}

async function getCurrentSubscription() {
  const registration = await window.navigator.serviceWorker.getRegistration("/");
  return registration ? registration.pushManager.getSubscription() : null;
}

async function detectPushStatus(): Promise<PushStatus> {
  if (!VAPID_PUBLIC_KEY) return "not-configured";
  if (!isPushSupported()) {
    return isIosDevice() && !isStandaloneApp() ? "needs-install" : "unsupported";
  }
  if (Notification.permission === "denied") return "blocked";
  const subscription = await getCurrentSubscription();
  return subscription && Notification.permission === "granted" ? "on" : "off";
}

function toSubscriptionKeys(subscription: PushSubscription): PushSubscriptionKeys | null {
  const json = subscription.toJSON();
  if (!json.endpoint || !json.keys?.p256dh || !json.keys?.auth) return null;
  return { endpoint: json.endpoint, p256dh: json.keys.p256dh, auth: json.keys.auth };
}

export function usePushNotifications() {
  const [status, setStatus] = useState<PushStatus>("checking");

  useEffect(() => {
    let isActive = true;
    detectPushStatus()
      .then((detected) => {
        if (isActive) setStatus(detected);
      })
      .catch(() => {
        if (isActive) setStatus("unsupported");
      });
    return () => {
      isActive = false;
    };
  }, []);

  const subscribe = useCallback(async (): Promise<PushSubscriptionKeys | null> => {
    const permission = await Notification.requestPermission();
    if (permission !== "granted") {
      setStatus(permission === "denied" ? "blocked" : "off");
      return null;
    }
    const registration = await window.navigator.serviceWorker.register(SERVICE_WORKER_PATH, {
      scope: "/",
    });
    await window.navigator.serviceWorker.ready;
    const existing = await registration.pushManager.getSubscription();
    const subscription =
      existing ??
      (await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: base64UrlToUint8Array(VAPID_PUBLIC_KEY),
      }));
    return toSubscriptionKeys(subscription);
  }, []);

  const unsubscribe = useCallback(async (): Promise<string | null> => {
    const subscription = await getCurrentSubscription();
    if (!subscription) return null;
    const endpoint = subscription.endpoint;
    await subscription.unsubscribe();
    return endpoint;
  }, []);

  return { status, setStatus, subscribe, unsubscribe };
}
