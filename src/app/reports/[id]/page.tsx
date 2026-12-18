"use client";

import {
  ArrowLeft,
  Check,
  Copy,
  Download,
  Pencil,
  Printer,
  Share2,
  Trash2,
} from "lucide-react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import PinGateModal, { getSavedPin } from "@/components/PinGateModal";
import ReportPdfSheet from "@/components/ReportPdfSheet";
import {
  buildWhatsAppSummary,
  formatDateTimeWita,
  getPdfFilename,
} from "@/lib/template";
import { EventReport } from "@/types/report";

export default function ReportDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const id = params.id;

  const [report, setReport] = useState<EventReport | null>(null);
  const [pinRequired, setPinRequired] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [exporting, setExporting] = useState(false);
  const [sharing, setSharing] = useState(false);
  const [copiedWa, setCopiedWa] = useState(false);
  const [pinModalOpen, setPinModalOpen] = useState(false);
  const [previewScale, setPreviewScale] = useState(1);

  const previewContainerRef = useRef<HTMLDivElement>(null);
  const exportTargetRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const res = await fetch(`/api/reports/${id}`, { cache: "no-store" });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Laporan tidak ditemukan.");
        if (!active) return;
        setReport(data.report);
        setPinRequired(Boolean(data.pinRequired));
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

  // Skala preview responsif agar muat rapi di layar HP maupun desktop tanpa merusak ukuran export 816x1056
  useEffect(() => {
    const el = previewContainerRef.current;
    if (!el) return;
    const updateScale = () => {
      const available = el.clientWidth;
      if (available <= 0) return;
      const scale = Math.min(1, available / 816);
      setPreviewScale(scale);
    };
    updateScale();
    const obs = new ResizeObserver(updateScale);
    obs.observe(el);
    return () => obs.disconnect();
  }, [report]);

  const generatePdfBlob = useCallback(async (): Promise<{ blob: Blob; filename: string } | null> => {
    const el = exportTargetRef.current;
    if (!report || !el) return null;
    const [{ default: html2canvas }, { jsPDF }] = await Promise.all([
      import("html2canvas"),
      import("jspdf"),
    ]);

    if (document.fonts?.ready) {
      await document.fonts.ready;
    }

    const canvas = await html2canvas(el, {
      scale: 2,
      useCORS: true,
      backgroundColor: "#ffffff",
      width: 816,
      windowWidth: 816,
      scrollX: 0,
      scrollY: 0,
      onclone: (clonedDoc) => {
        const style = clonedDoc.createElement("style");
        style.textContent = `
          .pdf-print-sheet img { display: inline-block; }
          .pdf-print-sheet th,
          .pdf-print-sheet td { line-height: 1.35 !important; }
        `;
        clonedDoc.head.appendChild(style);
      },
    });

    const imgData = canvas.toDataURL("image/jpeg", 0.94);
    const pdf = new jsPDF({
      orientation: "portrait",
      unit: "pt",
      format: "letter", // 612 x 792 pt persis seperti EVENT REPORT TWO.pdf
    });

    const pageWidth = pdf.internal.pageSize.getWidth();
    const pageHeight = pdf.internal.pageSize.getHeight();
    const imgRatio = canvas.height / canvas.width;
    const renderedHeight = pageWidth * imgRatio;

    if (renderedHeight <= pageHeight) {
      pdf.addImage(imgData, "JPEG", 0, 0, pageWidth, renderedHeight);
    } else {
      // Skala proporsional agar tetap rapi 1 halaman Letter bila slot crew ditambah banyak
      const fitWidth = pageHeight / imgRatio;
      const xOffset = (pageWidth - fitWidth) / 2;
      pdf.addImage(imgData, "JPEG", xOffset, 0, fitWidth, pageHeight);
    }

    const blob = pdf.output("blob");
    return { blob, filename: getPdfFilename(report) };
  }, [report]);

  const handleDownloadPdf = async () => {
    setExporting(true);
    try {
      const result = await generatePdfBlob();
      if (!result) return;
      const url = URL.createObjectURL(result.blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = result.filename;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (err) {
      alert(err instanceof Error ? err.message : "Gagal membuat file PDF.");
    } finally {
      setExporting(false);
    }
  };

  const handleShareWhatsApp = async () => {
    if (!report) return;
    setSharing(true);
    try {
      const summaryText = buildWhatsAppSummary(report);
      const result = await generatePdfBlob();
      if (result) {
        const pdfFile = new File([result.blob], result.filename, {
          type: "application/pdf",
        });

        // Di HP Android Chrome / iOS Safari PWA -> langsung buka Share Sheet dengan PDF terlampir!
        if (navigator.canShare && navigator.canShare({ files: [pdfFile] })) {
          await navigator.share({
            title: `EVENT REPORT TWO — ${report.eventName}`,
            text: summaryText,
            files: [pdfFile],
          });
          return;
        }

        // Fallback Desktop: download PDF + buka WhatsApp dengan teks ringkasan
        const url = URL.createObjectURL(result.blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = result.filename;
        a.click();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
      }

      const waUrl = `https://wa.me/?text=${encodeURIComponent(summaryText)}`;
      window.open(waUrl, "_blank", "noopener,noreferrer");
    } catch (err) {
      if ((err as DOMException)?.name !== "AbortError") {
        alert("Gagal membagikan PDF. Silakan gunakan tombol Download PDF lalu kirim manual ke WhatsApp.");
      }
    } finally {
      setSharing(false);
    }
  };

  const handleCopySummary = async () => {
    if (!report) return;
    try {
      await navigator.clipboard.writeText(buildWhatsAppSummary(report));
      setCopiedWa(true);
      setTimeout(() => setCopiedWa(false), 2000);
    } catch {
      alert("Gagal menyalin ringkasan.");
    }
  };

  const executeDelete = async (pin: string) => {
    if (!report) return;
    const res = await fetch(
      `/api/reports/${id}?actor=${encodeURIComponent(report.updatedBy || "Admin")}`,
      {
        method: "DELETE",
        headers: pin ? { "x-app-pin": pin } : {},
      }
    );
    if (res.status === 401) {
      setPinModalOpen(true);
      return;
    }
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      alert(data.error || "Gagal menghapus laporan.");
      return;
    }
    router.push("/");
  };

  const handleDeleteClick = () => {
    if (!report) return;
    const ok = window.confirm(
      `Hapus laporan "${report.eventName}"? Data ditandai DELETED di Google Sheets sehingga masih bisa dipulihkan oleh admin bila salah hapus.`
    );
    if (!ok) return;
    const savedPin = getSavedPin();
    if (pinRequired && !savedPin) {
      setPinModalOpen(true);
      return;
    }
    executeDelete(savedPin);
  };

  return (
    <div className="min-h-screen bg-brand-50">
      {/* Header Toolbar */}
      <header className="no-print sticky top-0 z-30 border-b border-brand-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-2 px-4 py-3">
          <div className="flex items-center gap-2.5">
            <Link
              href="/"
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-stone-200 text-stone-600 hover:bg-stone-50"
            >
              <ArrowLeft className="h-4 w-4" />
            </Link>
            <div className="min-w-0">
              <h1 className="truncate text-sm font-bold text-stone-900 sm:text-base">
                {report ? report.eventName : "Detail Event Report"}
              </h1>
              {report && (
                <p className="text-[11px] text-stone-500">
                  {report.areaPic} • Update: {formatDateTimeWita(report.updatedAt)} oleh{" "}
                  {report.updatedBy || "-"}
                </p>
              )}
            </div>
          </div>

          {report && (
            <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
              <Link
                href={`/reports/${report.id}/edit`}
                className="inline-flex items-center gap-1.5 rounded-xl border border-brand-200 bg-brand-50 px-3 py-2 text-xs font-semibold text-brand-900 hover:bg-brand-100"
              >
                <Pencil className="h-3.5 w-3.5" />
                Edit Data
              </Link>
              <button
                type="button"
                onClick={handleDownloadPdf}
                disabled={exporting}
                className="inline-flex items-center gap-1.5 rounded-xl bg-brand-600 px-3 py-2 text-xs font-semibold text-white hover:bg-brand-700 disabled:opacity-50"
              >
                <Download className="h-3.5 w-3.5" />
                {exporting ? "Membuat PDF..." : "Export PDF"}
              </button>
              <button
                type="button"
                onClick={handleShareWhatsApp}
                disabled={sharing}
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-2 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
              >
                <Share2 className="h-3.5 w-3.5" />
                {sharing ? "Menyiapkan..." : "Kirim WA"}
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                title="Cetak / Simpan sebagai PDF (Vektor)"
                className="inline-flex items-center gap-1 rounded-xl border border-stone-200 bg-white px-2.5 py-2 text-xs font-medium text-stone-700 hover:bg-stone-50"
              >
                <Printer className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Print</span>
              </button>
              <button
                type="button"
                onClick={handleCopySummary}
                title="Salin teks ringkasan WhatsApp"
                className="inline-flex items-center gap-1 rounded-xl border border-stone-200 bg-white px-2.5 py-2 text-xs font-medium text-stone-700 hover:bg-stone-50"
              >
                {copiedWa ? (
                  <Check className="h-3.5 w-3.5 text-emerald-600" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
              </button>
              <button
                type="button"
                onClick={handleDeleteClick}
                title="Hapus laporan"
                className="inline-flex items-center justify-center rounded-xl border border-red-200 bg-white p-2 text-red-600 hover:bg-red-50"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-3 py-5 sm:px-4">
        {loading ? (
          <div className="mx-auto h-[600px] max-w-[816px] animate-pulse rounded-2xl border border-brand-100 bg-white" />
        ) : error || !report ? (
          <div className="rounded-2xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">
            {error || "Laporan tidak ditemukan."}
          </div>
        ) : (
          <>
            {report.generalNotes && (
              <div className="no-print mb-4 rounded-2xl border border-brand-200 bg-white p-3.5 text-xs text-stone-700 shadow-sm">
                <span className="font-semibold text-stone-900">Catatan Event: </span>
                {report.generalNotes}
              </div>
            )}

            {/* Preview Responsif di Layar HP & Desktop */}
            <div ref={previewContainerRef} className="no-print mx-auto flex w-full justify-center">
              <div
                style={{
                  width: `${Math.round(816 * previewScale)}px`,
                  height: `${Math.round(1056 * previewScale)}px`,
                  overflow: "hidden",
                }}
                className="rounded-lg border border-stone-300 bg-white shadow-xl"
              >
                <div
                  style={{
                    width: "816px",
                    minHeight: "1056px",
                    transform: `scale(${previewScale})`,
                    transformOrigin: "top left",
                  }}
                >
                  <ReportPdfSheet report={report} />
                </div>
              </div>
            </div>

            {/* Target Asli (Unscaled 816x1056) untuk html2canvas Export PDF & window.print() */}
            <div
              className="print-only-wrapper pointer-events-none fixed left-[-10000px] top-0 bg-white"
              style={{ width: "816px", minHeight: "1056px" }}
            >
              <ReportPdfSheet report={report} innerRef={exportTargetRef} />
            </div>
          </>
        )}
      </main>

      <PinGateModal
        open={pinModalOpen}
        onClose={() => setPinModalOpen(false)}
        title="Masukkan PIN untuk Menghapus"
        onVerified={async (pin) => {
          setPinModalOpen(false);
          await executeDelete(pin);
        }}
      />
    </div>
  );
}
