"use client";

import { Lock, X } from "lucide-react";
import { FormEvent, useState } from "react";

interface PinGateModalProps {
  open: boolean;
  onClose: () => void;
  onVerified: (pin: string) => void;
  title?: string;
}

export function getSavedPin(): string {
  if (typeof window === "undefined") return "";
  return sessionStorage.getItem("two_app_pin") || "";
}

export function savePin(pin: string) {
  if (typeof window === "undefined") return;
  sessionStorage.setItem("two_app_pin", pin);
}

export default function PinGateModal({
  open,
  onClose,
  onVerified,
  title = "Masukkan PIN Tim TWO",
}: PinGateModalProps) {
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  if (!open) return null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pin }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.message || "PIN tidak valid.");
        return;
      }
      savePin(pin);
      setPin("");
      onVerified(pin);
    } catch {
      setError("Gagal memeriksa PIN. Periksa koneksi.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="no-print fixed inset-0 z-50 flex items-center justify-center bg-stone-900/50 p-4 backdrop-blur-sm">
      <div className="w-full max-w-sm rounded-2xl border border-brand-200 bg-white p-5 shadow-2xl">
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-100 text-brand-700">
              <Lock className="h-4 w-4" />
            </div>
            <h2 className="text-base font-semibold text-stone-900">{title}</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-stone-400 hover:bg-stone-100 hover:text-stone-600"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <p className="mb-4 text-xs text-stone-500">
          PIN diperlukan sebelum menyimpan, mengedit, atau menghapus laporan agar data aman dari salah ubah.
        </p>
        <form onSubmit={handleSubmit} className="space-y-3">
          <input
            type="password"
            inputMode="numeric"
            autoFocus
            value={pin}
            onChange={(e) => setPin(e.target.value)}
            placeholder="Masukkan PIN..."
            className="w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-center text-lg tracking-widest outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-200"
          />
          {error && <p className="text-center text-xs font-medium text-red-600">{error}</p>}
          <button
            type="submit"
            disabled={loading || !pin.trim()}
            className="w-full rounded-xl bg-brand-600 py-2.5 text-sm font-semibold text-white hover:bg-brand-700 disabled:opacity-50"
          >
            {loading ? "Memeriksa..." : "Lanjutkan"}
          </button>
        </form>
      </div>
    </div>
  );
}
