"use client";

import { useEffect } from "react";

export function ServiceWorkerRegistration() {
  useEffect(() => {
    if (!("serviceWorker" in navigator)) return;
    void navigator.serviceWorker
      .register("/sw.js")
      .catch((error: unknown) => console.error("iSpeak offline app-shell registration failed:", error));
  }, []);

  return null;
}
