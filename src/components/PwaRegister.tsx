"use client";

import { Download, X } from "lucide-react";
import { useEffect, useState } from "react";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

export default function PwaRegister() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [showBanner, setShowBanner] = useState(false);

  useEffect(() => {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch((err) => {
        console.warn("SW register skipped:", err);
      });
    }

    const handleBeforeInstall = (e: Event) => {
      e.preventDefault();
      if (sessionStorage.getItem("two_pwa_dismissed") === "1") return;
      setDeferredPrompt(e as BeforeInstallPromptEvent);
      setShowBanner(true);
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstall);
    return () => window.removeEventListener("beforeinstallprompt", handleBeforeInstall);
  }, []);

  const handleInstall = async () => {
    if (!deferredPrompt) return;
    await deferredPrompt.prompt();
    const choice = await deferredPrompt.userChoice;
    if (choice.outcome === "accepted") {
      setShowBanner(false);
    }
    setDeferredPrompt(null);
  };

  if (!showBanner) return null;

  return (
    <div className="no-print fixed bottom-4 left-4 right-4 z-50 mx-auto max-w-md rounded-2xl border border-brand-200 bg-white/95 p-3.5 shadow-xl backdrop-blur">
      <div className="flex items-center gap-3">
        <img
          src="/icons/icon-192.png"
          alt="TWO Event Report"
          className="h-11 w-11 rounded-xl border border-brand-100 object-cover"
        />
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-stone-900">Install TWO Report</p>
          <p className="text-xs text-stone-500">Pasang di layar utama HP biar cepat buka saat event.</p>
        </div>
        <button
          type="button"
          onClick={handleInstall}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-brand-600 px-3 py-2 text-xs font-semibold text-white hover:bg-brand-700"
        >
          <Download className="h-3.5 w-3.5" />
          Install
        </button>
        <button
          type="button"
          aria-label="Tutup banner install"
          onClick={() => {
            sessionStorage.setItem("two_pwa_dismissed", "1");
            setShowBanner(false);
          }}
          className="rounded-lg p-1 text-stone-400 hover:bg-stone-100 hover:text-stone-600"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
