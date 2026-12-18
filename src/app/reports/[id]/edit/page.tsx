"use client";

import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import PinGateModal, { getSavedPin } from "@/components/PinGateModal";
import ReportForm from "@/components/ReportForm";
import { EventReport, EventReportPayload, ReportsListResponse } from "@/types/report";

export default function EditReportPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const id = params.id;

  const [report, setReport] = useState<EventReport | null>(null);
  const [crewSuggestions, setCrewSuggestions] = useState<string[]>([]);
  const [pinRequired, setPinRequired] = useState(false);
  const [pinModalOpen, setPinModalOpen] = useState(false);
  const [pendingPayload, setPendingPayload] = useState<EventReportPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const [detailRes, listRes] = await Promise.all([
          fetch(`/api/reports/${id}`, { cache: "no-store" }),
          fetch("/api/reports", { cache: "no-store" }),
        ]);
        const detailData = await detailRes.json();
        if (!detailRes.ok) {
          throw new Error(detailData.error || "Laporan tidak ditemukan.");
        }
        const listData = (await listRes.json().catch(() => ({}))) as Partial<ReportsListResponse>;
        if (!active) return;
        setReport(detailData.report);
        setPinRequired(Boolean(detailData.pinRequired));
        setCrewSuggestions(listData.crewSuggestions || []);
      } catch (err) {
        if (active) setError(err instanceof Error ? err.message : "Gagal memuat laporan.");
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [id]);

  const submitUpdate = async (payload: EventReportPayload, pin: string) => {
    const res = await fetch(`/api/reports/${id}`, {
      method: "PUT",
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
      throw new Error("Masukkan PIN tim untuk menyimpan perubahan.");
    }
    if (!res.ok) {
      throw new Error(data.error || "Gagal memperbarui laporan.");
    }
    router.push(`/reports/${id}`);
  };

  const handleSubmit = async (payload: EventReportPayload) => {
    const savedPin = getSavedPin();
    if (pinRequired && !savedPin) {
      setPendingPayload(payload);
      setPinModalOpen(true);
      return;
    }
    await submitUpdate(payload, savedPin);
  };

  return (
    <div className="min-h-screen bg-brand-50">
      <header className="sticky top-0 z-30 border-b border-brand-200 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-4xl items-center gap-3 px-4 py-3">
          <Link
            href={`/reports/${id}`}
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-stone-200 text-stone-600 hover:bg-stone-50"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div>
            <h1 className="text-base font-bold text-stone-900">
              Edit Event Report {report ? `— ${report.eventName}` : ""}
            </h1>
            <p className="text-xs text-stone-500">
              Perbaiki data yang salah input. Setiap perubahan otomatis tercatat di tab EditHistory.
            </p>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-4 py-5">
        {loading ? (
          <div className="h-64 animate-pulse rounded-2xl border border-brand-100 bg-white/70" />
        ) : error || !report ? (
          <div className="rounded-2xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">
            {error || "Laporan tidak ditemukan."}
          </div>
        ) : (
          <ReportForm
            initialData={{
              eventName: report.eventName,
              eventDate: report.eventDate,
              areaPic: report.areaPic,
              picName: report.picName,
              malamItems: report.malamItems,
              pagiItems: report.pagiItems,
              generalNotes: report.generalNotes,
              updatedBy: report.updatedBy,
              status: report.status,
            }}
            submitLabel="Simpan Perubahan (Update)"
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
            await submitUpdate(pendingPayload, pin);
            setPendingPayload(null);
          }
        }}
      />
    </div>
  );
}
