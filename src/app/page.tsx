"use client";

import {
  Calendar,
  Copy,
  Database,
  Eye,
  FilePlus2,
  MapPin,
  Pencil,
  RefreshCw,
  Search,
  Sparkles,
  UserCheck,
} from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { EventReport, ReportsListResponse } from "@/types/report";
import { formatDateTimeWita, formatDisplayDate } from "@/lib/template";

export default function HomePage() {
  const [reports, setReports] = useState<EventReport[]>([]);
  const [mode, setMode] = useState<"sheets" | "demo">("demo");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [areaFilter, setAreaFilter] = useState("ALL");

  const fetchReports = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/reports", { cache: "no-store" });
      const data = (await res.json()) as ReportsListResponse & { error?: string };
      if (!res.ok) {
        throw new Error(data.error || "Gagal memuat data laporan.");
      }
      setReports(data.reports || []);
      setMode(data.mode || "demo");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Terjadi kesalahan.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchReports();
  }, [fetchReports]);

  const areaOptions = useMemo(() => {
    const set = new Set<string>();
    reports.forEach((r) => {
      if (r.areaPic?.trim()) set.add(r.areaPic.trim());
    });
    return Array.from(set).sort();
  }, [reports]);

  const filteredReports = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return reports.filter((r) => {
      const matchArea = areaFilter === "ALL" || r.areaPic === areaFilter;
      if (!matchArea) return false;
      if (!q) return true;
      return (
        r.eventName.toLowerCase().includes(q) ||
        r.areaPic.toLowerCase().includes(q) ||
        (r.picName || "").toLowerCase().includes(q) ||
        (r.updatedBy || "").toLowerCase().includes(q) ||
        r.eventDate.includes(q)
      );
    });
  }, [reports, searchQuery, areaFilter]);

  const totalFinal = reports.filter((r) => r.status === "FINAL").length;

  return (
    <div className="min-h-screen bg-brand-50">
      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-brand-200/80 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3">
          <div className="flex items-center gap-3">
            <img
              src="/images/two-logo-gold.png"
              alt="TWO The Wedding Organizer"
              className="h-10 w-auto object-contain"
            />
            <div>
              <h1 className="text-base font-bold leading-tight text-stone-900">
                TWO Event Report
              </h1>
              <p className="text-[11px] text-stone-500">
                THE WEDDING ORGANIZER • Digital Report &amp; PDF
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={fetchReports}
              title="Muat ulang dari Spreadsheet"
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-brand-200 bg-white text-stone-600 hover:bg-brand-50"
            >
              <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
            </button>
            <Link
              href="/new"
              className="inline-flex items-center gap-1.5 rounded-xl bg-brand-600 px-3.5 py-2 text-xs font-semibold text-white shadow-sm hover:bg-brand-700 sm:text-sm"
            >
              <FilePlus2 className="h-4 w-4" />
              <span>Buat Report</span>
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl space-y-4 px-4 py-5">
        {/* Banner Status Koneksi Backend */}
        {!loading && mode === "demo" && (
          <div className="flex items-start gap-2.5 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-900">
            <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
            <div>
              <span className="font-semibold">Mode Demo Lokal Aktif.</span> Semua fitur input, edit, dan export PDF sudah berjalan penuh dengan data contoh. Isi{" "}
              <code className="rounded bg-amber-100 px-1 py-0.5 font-mono text-[11px]">
                GOOGLE_SPREADSHEET_ID
              </code>
              ,{" "}
              <code className="rounded bg-amber-100 px-1 py-0.5 font-mono text-[11px]">
                GOOGLE_SERVICE_ACCOUNT_EMAIL
              </code>
              , dan{" "}
              <code className="rounded bg-amber-100 px-1 py-0.5 font-mono text-[11px]">
                GOOGLE_PRIVATE_KEY
              </code>{" "}
              di <code className="rounded bg-amber-100 px-1 py-0.5 font-mono text-[11px]">.env.local</code>{" "}
              untuk menyimpan permanen ke Google Sheets.
            </div>
          </div>
        )}

        {!loading && mode === "sheets" && (
          <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50/80 px-3.5 py-2 text-xs text-emerald-800">
            <Database className="h-3.5 w-3.5" />
            Terhubung langsung ke <strong>Google Sheets</strong> • {reports.length} laporan aktif
          </div>
        )}

        {/* Ringkasan Singkat */}
        <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
          <div className="rounded-2xl border border-brand-200 bg-white p-3.5 shadow-sm">
            <p className="text-[11px] font-medium text-stone-500">Total Laporan</p>
            <p className="mt-1 text-xl font-bold text-stone-900">{reports.length}</p>
          </div>
          <div className="rounded-2xl border border-brand-200 bg-white p-3.5 shadow-sm">
            <p className="text-[11px] font-medium text-stone-500">Status Final</p>
            <p className="mt-1 text-xl font-bold text-emerald-700">{totalFinal}</p>
          </div>
          <div className="rounded-2xl border border-brand-200 bg-white p-3.5 shadow-sm">
            <p className="text-[11px] font-medium text-stone-500">Jumlah Area</p>
            <p className="mt-1 text-xl font-bold text-brand-700">{areaOptions.length || 0}</p>
          </div>
        </div>

        {/* Filter & Search */}
        <div className="flex flex-col gap-2.5 sm:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari nama pengantin, tanggal, PIC, atau penginput..."
              className="w-full rounded-xl border border-brand-200 bg-white py-2.5 pl-9 pr-3 text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
            />
          </div>
          <select
            value={areaFilter}
            onChange={(e) => setAreaFilter(e.target.value)}
            className="rounded-xl border border-brand-200 bg-white px-3.5 py-2.5 text-sm text-stone-700 outline-none focus:border-brand-500"
          >
            <option value="ALL">Semua Area</option>
            {areaOptions.map((a) => (
              <option key={a} value={a}>
                {a}
              </option>
            ))}
          </select>
        </div>

        {/* Error */}
        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {/* Daftar Card Laporan */}
        {loading ? (
          <div className="space-y-3">
            {[1, 2].map((i) => (
              <div
                key={i}
                className="h-28 animate-pulse rounded-2xl border border-brand-100 bg-white/70"
              />
            ))}
          </div>
        ) : filteredReports.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-brand-300 bg-white p-10 text-center">
            <p className="text-sm font-semibold text-stone-800">
              {reports.length === 0
                ? "Belum ada Event Report."
                : "Tidak ada laporan yang cocok dengan pencarian."}
            </p>
            <p className="mt-1 text-xs text-stone-500">
              Klik tombol Buat Report untuk mulai mencatat tanpa perlu ketik ulang di grup WhatsApp.
            </p>
            <Link
              href="/new"
              className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-brand-600 px-4 py-2 text-xs font-semibold text-white hover:bg-brand-700"
            >
              <FilePlus2 className="h-4 w-4" />
              Buat Event Report Pertama
            </Link>
          </div>
        ) : (
          <div className="grid gap-3">
            {filteredReports.map((report) => {
              const htFilled =
                report.malamItems
                  .find((i) => i.key === "ht")
                  ?.crewSlots.filter((s) => s.trim()).length || 0;
              const outfitFilled =
                report.malamItems
                  .find((i) => i.key === "outfit_malam")
                  ?.crewSlots.filter((s) => s.trim()).length || 0;

              return (
                <article
                  key={report.id}
                  className="rounded-2xl border border-brand-200 bg-white p-4 shadow-sm transition hover:border-brand-300 hover:shadow-md"
                >
                  <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="text-base font-bold tracking-wide text-stone-900">
                          {report.eventName}
                        </h2>
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-bold tracking-wide ${
                            report.status === "FINAL"
                              ? "bg-emerald-100 text-emerald-800"
                              : "bg-amber-100 text-amber-800"
                          }`}
                        >
                          {report.status}
                        </span>
                      </div>

                      <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-stone-600">
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="h-3.5 w-3.5 text-brand-600" />
                          {formatDisplayDate(report.eventDate)}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="h-3.5 w-3.5 text-brand-600" />
                          {report.areaPic}
                          {report.picName ? ` • ${report.picName}` : ""}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <UserCheck className="h-3.5 w-3.5 text-brand-600" />
                          {report.updatedBy || "-"}
                        </span>
                      </div>

                      <p className="mt-1.5 text-[11px] text-stone-400">
                        HT terisi: {htFilled} crew • Outfit Malam: {outfitFilled} crew • Update terakhir:{" "}
                        {formatDateTimeWita(report.updatedAt)}
                      </p>
                    </div>

                    <div className="flex shrink-0 flex-wrap items-center gap-2">
                      <Link
                        href={`/reports/${report.id}`}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-brand-600 px-3 py-2 text-xs font-semibold text-white hover:bg-brand-700"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        Lihat &amp; PDF
                      </Link>
                      <Link
                        href={`/reports/${report.id}/edit`}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-brand-200 bg-brand-50 px-3 py-2 text-xs font-semibold text-brand-900 hover:bg-brand-100"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                        Edit
                      </Link>
                      <Link
                        href={`/new?duplicate=${report.id}`}
                        title="Duplikat laporan ini untuk event atau Area lain"
                        className="inline-flex items-center gap-1 rounded-xl border border-stone-200 bg-white px-2.5 py-2 text-xs font-medium text-stone-600 hover:bg-stone-50"
                      >
                        <Copy className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
