"use client";

import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import PinGateModal, { getSavedPin } from "@/components/PinGateModal";
import ReportForm from "@/components/ReportForm";
import { createEmptyReportPayload } from "@/lib/template";
import { EventReportPayload, ReportsListResponse } from "@/types/report";

function NewReportContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const duplicateId = searchParams.get("duplicate");

  const [initialData, setInitialData] = useState<EventReportPayload | null>(null);
  const [crewSuggestions, setCrewSuggestions] = useState<string[]>([]);
  const [pinRequired, setPinRequired] = useState(false);
  const [pinModalOpen, setPinModalOpen] = useState(false);
  const [pendingPayload, setPendingPayload] = useState<EventReportPayload | null>(null);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const res = await fetch("/api/reports", { cache: "no-store" });
        const data = (await res.json()) as ReportsListResponse;
        if (!active) return;
        setPinRequired(Boolean(data.pinRequired));
        setCrewSuggestions(data.crewSuggestions || []);

        if (duplicateId) {
          const found = (data.reports || []).find((r) => r.id === duplicateId);
          if (found) {
            setInitialData({
              eventName: found.eventName,
              eventDate: found.eventDate,
              areaPic: found.areaPic === "Area 1" ? "Area 2" : found.areaPic,
              picName: found.picName,
              malamItems: found.malamItems,
              pagiItems: found.pagiItems,
              generalNotes: found.generalNotes,
              updatedBy: "",
              status: "FINAL",
            });
            return;
          }
        }
        setInitialData(createEmptyReportPayload());
      } catch {
        if (active) setInitialData(createEmptyReportPayload());
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [duplicateId]);

  const submitToApi = async (payload: EventReportPayload, pin: string) => {
    const res = await fetch("/api/reports", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(pin ? { "x-app-pin": pin } : {}),
      },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (res.status === 401) {
      setPendingPayload(payload);
      setPinModalOpen(true);
      throw new Error("Masukkan PIN tim untuk menyimpan laporan.");
    }
    if (!res.ok) {
      throw new Error(data.error || "Gagal menyimpan laporan baru.");
    }
    router.push(`/reports/${data.report.id}`);
  };

  const handleSubmit = async (payload: EventReportPayload) => {
    const savedPin = getSavedPin();
    if (pinRequired && !savedPin) {
      setPendingPayload(payload);
      setPinModalOpen(true);
      return;
    }
    await submitToApi(payload, savedPin);
  };

  return (
    <div className="min-h-screen bg-brand-50">
      <header className="sticky top-0 z-30 border-b border-brand-200 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-4xl items-center gap-3 px-4 py-3">
          <Link
            href="/"
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-stone-200 text-stone-600 hover:bg-stone-50"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div>
            <h1 className="text-base font-bold text-stone-900">
              {duplicateId ? "Duplikat Event Report" : "Buat Event Report Baru"}
            </h1>
            <p className="text-xs text-stone-500">
              Isi daftar properti malam &amp; pagi TWO — siap disimpan &amp; di-export ke PDF.
            </p>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-4 py-5">
        {!initialData ? (
          <div className="h-64 animate-pulse rounded-2xl border border-brand-100 bg-white/70" />
        ) : (
          <ReportForm
            initialData={initialData}
            submitLabel="Simpan Event Report"
            crewSuggestions={crewSuggestions}
            onSubmit={handleSubmit}
          />
        )}
      </main>

      <PinGateModal
        open={pinModalOpen}
        onClose={() => setPinModalOpen(false)}
        onVerified={async (pin) => {
          setPinModalOpen(false);
          if (pendingPayload) {
            await submitToApi(pendingPayload, pin);
            setPendingPayload(null);
          }
        }}
      />
    </div>
  );
}

export default function NewReportPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-brand-50" />}>
      <NewReportContent />
    </Suspense>
  );
}
