"use client";

import {
  Calculator,
  ChevronDown,
  ChevronUp,
  Minus,
  Plus,
  Save,
} from "lucide-react";
import { FormEvent, useState } from "react";
import { EventReportPayload, ReportItemRow, ReportStatus } from "@/types/report";

interface ReportFormProps {
  initialData: EventReportPayload;
  submitLabel: string;
  crewSuggestions?: string[];
  onSubmit: (payload: EventReportPayload) => Promise<void>;
}

const PRESET_AREAS = ["Area 1", "Area 2", "Area 3", "Area 4", "VIP / Stage", "All Area"];

export default function ReportForm({
  initialData,
  submitLabel,
  crewSuggestions = [],
  onSubmit,
}: ReportFormProps) {
  const [eventName, setEventName] = useState(initialData.eventName);
  const [eventDate, setEventDate] = useState(initialData.eventDate);
  const [areaPic, setAreaPic] = useState(initialData.areaPic || "Area 1");
  const [picName, setPicName] = useState(initialData.picName || "");
  const [updatedBy, setUpdatedBy] = useState(initialData.updatedBy || "");
  const [status, setStatus] = useState<ReportStatus>(initialData.status || "FINAL");
  const [generalNotes, setGeneralNotes] = useState(initialData.generalNotes || "");
  const [malamItems, setMalamItems] = useState<ReportItemRow[]>(
    structuredClone(initialData.malamItems)
  );
  const [pagiItems, setPagiItems] = useState<ReportItemRow[]>(
    structuredClone(initialData.pagiItems)
  );
  const [openSection, setOpenSection] = useState<"malam" | "pagi" | "both">("both");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const updateRow = (
    section: "malam" | "pagi",
    index: number,
    updater: (row: ReportItemRow) => ReportItemRow
  ) => {
    const setter = section === "malam" ? setMalamItems : setPagiItems;
    setter((prev) => prev.map((row, i) => (i === index ? updater(row) : row)));
  };

  const handleAutoCount = (section: "malam" | "pagi", index: number) => {
    updateRow(section, index, (row) => {
      const count = row.crewSlots.filter((s) => s.trim().length > 0).length;
      return { ...row, total: count > 0 ? String(count) : "" };
    });
  };

  const handleAddSlot = (section: "malam" | "pagi", index: number) => {
    updateRow(section, index, (row) => ({
      ...row,
      crewSlots: [...row.crewSlots, ""],
    }));
  };

  const handleRemoveSlot = (section: "malam" | "pagi", index: number) => {
    updateRow(section, index, (row) => {
      if (row.crewSlots.length <= 1) return row;
      return { ...row, crewSlots: row.crewSlots.slice(0, -1) };
    });
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    if (!eventName.trim()) {
      setError("Nama event / pengantin wajib diisi.");
      return;
    }
    if (!updatedBy.trim()) {
      setError("Nama penginput / pengedit wajib diisi agar tercatat di riwayat Spreadsheet.");
      return;
    }
    setSubmitting(true);
    try {
      await onSubmit({
        eventName: eventName.trim().toUpperCase(),
        eventDate,
        areaPic: areaPic.trim() || "Area 1",
        picName: picName.trim(),
        malamItems,
        pagiItems,
        generalNotes: generalNotes.trim(),
        updatedBy: updatedBy.trim(),
        status,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal menyimpan laporan.");
    } finally {
      setSubmitting(false);
    }
  };

  const renderSection = (section: "malam" | "pagi", items: ReportItemRow[], title: string) => {
    const isExpanded = openSection === "both" || openSection === section;
    return (
      <section className="rounded-2xl border border-brand-200 bg-white shadow-sm">
        <button
          type="button"
          onClick={() =>
            setOpenSection((prev) =>
              prev === "both" ? (section === "malam" ? "pagi" : "malam") : prev === section ? "both" : "both"
            )
          }
          className="flex w-full items-center justify-between border-b border-brand-100 px-4 py-3.5 text-left"
        >
          <div>
            <h2 className="text-sm font-bold tracking-wide text-stone-900">{title}</h2>
            <p className="text-xs text-stone-500">
              {section === "malam"
                ? "Papan Panjang, HT, Saramonic, Megaphone, Acrylic Sign, Cue Card & Outfit Malam"
                : "Totebag, Kipas, Payung, Outfit Pagi Cewek/Cowok & DLL"}
            </p>
          </div>
          {isExpanded ? (
            <ChevronUp className="h-4 w-4 text-stone-400" />
          ) : (
            <ChevronDown className="h-4 w-4 text-stone-400" />
          )}
        </button>

        {isExpanded && (
          <div className="divide-y divide-stone-100">
            {items.map((row, idx) => {
              const filledCount = row.crewSlots.filter((s) => s.trim()).length;
              const isSharedChild = row.mode === "shared_child";
              const isSharedParent = row.mode === "shared_parent";

              return (
                <div key={row.key} className="p-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-semibold text-stone-900">{row.label}</span>
                        {(row.mode === "slots" || isSharedParent) && (
                          <span className="rounded-full bg-brand-100 px-2 py-0.5 text-[11px] font-medium text-brand-800">
                            {filledCount}/{row.crewSlots.length} terisi
                          </span>
                        )}
                      </div>
                      {(row.key === "outfit_malam" ||
                        row.key === "outfit_pagi_cewek" ||
                        row.key === "outfit_pagi_cowok" ||
                        row.key === "dll") && (
                        <input
                          type="text"
                          value={row.subLabel || ""}
                          onChange={(e) =>
                            updateRow(section, idx, (r) => ({ ...r, subLabel: e.target.value }))
                          }
                          placeholder={
                            row.key === "dll"
                              ? "Nama barang tambahan (opsional)"
                              : "Keterangan outfit, mis: Suit Hitam / Dress Cream"
                          }
                          className="mt-1.5 w-full max-w-xs rounded-lg border border-stone-200 px-2.5 py-1.5 text-xs outline-none focus:border-brand-500"
                        />
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      <label className="text-xs font-medium text-stone-500">Total</label>
                      <input
                        type="text"
                        inputMode="numeric"
                        value={row.total}
                        onChange={(e) =>
                          updateRow(section, idx, (r) => ({ ...r, total: e.target.value }))
                        }
                        placeholder="-"
                        className="w-16 rounded-lg border border-stone-300 px-2 py-1.5 text-center text-sm font-semibold outline-none focus:border-brand-500"
                      />
                      {row.mode === "slots" && (
                        <button
                          type="button"
                          title="Hitung otomatis dari jumlah nama crew yang diisi"
                          onClick={() => handleAutoCount(section, idx)}
                          className="inline-flex items-center gap-1 rounded-lg border border-brand-200 bg-brand-50 px-2 py-1.5 text-[11px] font-medium text-brand-800 hover:bg-brand-100"
                        >
                          <Calculator className="h-3.5 w-3.5" />
                          Auto
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Input Crew Slots */}
                  {(row.mode === "slots" || isSharedParent) && (
                    <div className="mt-3">
                      {isSharedParent && (
                        <p className="mb-2 text-[11px] text-stone-500">
                          Slot Crew Outfit Pagi (dipakai bersama baris Cewek &amp; Cowok seperti di format PDF):
                        </p>
                      )}
                      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4">
                        {row.crewSlots.map((val, slotIdx) => (
                          <div key={slotIdx} className="relative flex items-center">
                            <span className="pointer-events-none absolute left-2.5 text-xs font-medium text-stone-400">
                              {slotIdx + 1}.
                            </span>
                            <input
                              type="text"
                              list="crew-suggestions-list"
                              value={val}
                              onChange={(e) =>
                                updateRow(section, idx, (r) => {
                                  const next = [...r.crewSlots];
                                  next[slotIdx] = e.target.value;
                                  return { ...r, crewSlots: next };
                                })
                              }
                              placeholder="Nama crew"
                              className="w-full rounded-lg border border-stone-200 bg-stone-50/70 py-1.5 pl-7 pr-2 text-xs text-stone-900 outline-none focus:border-brand-500 focus:bg-white"
                            />
                          </div>
                        ))}
                      </div>
                      <div className="mt-2 flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleAddSlot(section, idx)}
                          className="inline-flex items-center gap-1 rounded-lg border border-stone-200 px-2.5 py-1 text-[11px] font-medium text-stone-600 hover:bg-stone-50"
                        >
                          <Plus className="h-3 w-3" /> Tambah Slot
                        </button>
                        <button
                          type="button"
                          onClick={() => handleRemoveSlot(section, idx)}
                          disabled={row.crewSlots.length <= 1}
                          className="inline-flex items-center gap-1 rounded-lg border border-stone-200 px-2.5 py-1 text-[11px] font-medium text-stone-600 hover:bg-stone-50 disabled:opacity-40"
                        >
                          <Minus className="h-3 w-3" /> Kurangi Slot
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Mode teks bebas */}
                  {row.mode === "text" && (
                    <div className="mt-2.5">
                      <input
                        type="text"
                        value={row.noteText || ""}
                        onChange={(e) =>
                          updateRow(section, idx, (r) => ({ ...r, noteText: e.target.value }))
                        }
                        placeholder="Catatan / nama PIC pemegang barang (opsional)"
                        className="w-full rounded-lg border border-stone-200 bg-stone-50/70 px-3 py-2 text-xs outline-none focus:border-brand-500 focus:bg-white"
                      />
                    </div>
                  )}

                  {isSharedChild && (
                    <p className="mt-1.5 text-[11px] italic text-stone-400">
                      Daftar nama crew untuk baris ini berada pada kolom gabungan Outfit Pagi di atas.
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>
    );
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5 pb-28">
      <datalist id="crew-suggestions-list">
        {crewSuggestions.map((name) => (
          <option key={name} value={name} />
        ))}
      </datalist>

      {/* Informasi Utama Event */}
      <section className="rounded-2xl border border-brand-200 bg-white p-4 shadow-sm sm:p-5">
        <h2 className="mb-3.5 text-sm font-bold tracking-wide text-stone-900">
          Informasi Event
        </h2>
        <div className="grid gap-3.5 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-semibold text-stone-700">
              Nama Pengantin / Event <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              required
              value={eventName}
              onChange={(e) => setEventName(e.target.value)}
              placeholder="Contoh: DENIS DEBORA"
              className="w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm font-semibold uppercase outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-stone-700">
              Tanggal Event <span className="text-red-500">*</span>
            </label>
            <input
              type="date"
              required
              value={eventDate}
              onChange={(e) => setEventDate(e.target.value)}
              className="w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-stone-700">
              Area / Kode Laporan
            </label>
            <input
              type="text"
              list="area-presets"
              value={areaPic}
              onChange={(e) => setAreaPic(e.target.value)}
              placeholder="Area 1"
              className="w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
            />
            <datalist id="area-presets">
              {PRESET_AREAS.map((a) => (
                <option key={a} value={a} />
              ))}
            </datalist>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-stone-700">
              Nama PIC / Koordinator (Tanda Tangan)
            </label>
            <input
              type="text"
              list="crew-suggestions-list"
              value={picName}
              onChange={(e) => setPicName(e.target.value)}
              placeholder="Opsional (tampil di bawah garis Area)"
              className="w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-stone-700">
              Diinput / Diedit Oleh <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              required
              list="crew-suggestions-list"
              value={updatedBy}
              onChange={(e) => setUpdatedBy(e.target.value)}
              placeholder="Nama Anda"
              className="w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-stone-700">
              Status Laporan
            </label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as ReportStatus)}
              className="w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
            >
              <option value="FINAL">FINAL (Siap export & kirim grup WA)</option>
              <option value="DRAFT">DRAFT (Masih dilengkapi / sementara)</option>
            </select>
          </div>

          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-semibold text-stone-700">
              Catatan Tambahan (Opsional — untuk arsip & ringkasan WA)
            </label>
            <textarea
              rows={2}
              value={generalNotes}
              onChange={(e) => setGeneralNotes(e.target.value)}
              placeholder="Contoh: 1 unit HT baterai drop, 2 payung dikembalikan ke gudang besok pagi..."
              className="w-full rounded-xl border border-stone-300 px-3.5 py-2 text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
            />
          </div>
        </div>
      </section>

      {/* Tabel 1 & Tabel 2 */}
      {renderSection("malam", malamItems, "LIST PROPERTY MALAM TWO")}
      {renderSection("pagi", pagiItems, "LIST PROPERTI PAGI TWO")}

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
          {error}
        </div>
      )}

      {/* Sticky Bottom Save Bar (Mobile-friendly) */}
      <div className="no-print fixed bottom-0 left-0 right-0 z-40 border-t border-brand-200 bg-white/95 p-3 shadow-lg backdrop-blur">
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-3">
          <div className="hidden text-xs text-stone-500 sm:block">
            Data tersimpan ke Google Sheets &amp; langsung bisa di-export ke PDF.
          </div>
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-brand-600 px-5 py-3 text-sm font-semibold text-white shadow-sm hover:bg-brand-700 disabled:opacity-50 sm:w-auto"
          >
            <Save className="h-4 w-4" />
            {submitting ? "Menyimpan..." : submitLabel}
          </button>
        </div>
      </div>
    </form>
  );
}
