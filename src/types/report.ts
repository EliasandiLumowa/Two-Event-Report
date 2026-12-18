export type ReportStatus = "FINAL" | "DRAFT";

export interface ReportItemRow {
  key: string;
  label: string;
  /** Sub-label opsional (misalnya warna/jenis outfit atau keterangan tambahan) */
  subLabel?: string;
  /** Total keseluruhan (string agar bisa kosong seperti MEGAPHONE/KIPAS/PAYUNG/DLL) */
  total: string;
  /** Mode tampilan kolom Crew di PDF */
  mode: "slots" | "text" | "shared_parent" | "shared_child";
  /** Jumlah kolom grid untuk mode 'slots' (4 untuk PAPAN/HT/OUTFIT, 5 untuk SARAMONIC/MEGAPHONE, 2 untuk TOTEBAG/KIPAS) */
  columns?: number;
  /** Daftar nama crew per nomor urut (index 0 = nomor 1.) */
  crewSlots: string[];
  /** Teks bebas untuk baris tipe 'text' (VIP SIGN, FAMILY SIGN, CUE CARD, PAYUNG, DLL) */
  noteText?: string;
}

export interface EventReport {
  id: string;
  eventName: string;
  /** Format ISO YYYY-MM-DD */
  eventDate: string;
  /** Contoh: "Area 1", "Area 2", dll. */
  areaPic: string;
  /** Nama penanggung jawab / koordinator (opsional di bawah garis Area) */
  picName: string;
  malamItems: ReportItemRow[];
  pagiItems: ReportItemRow[];
  /** Catatan tambahan di aplikasi (tidak mengganggu layout 1 halaman PDF) */
  generalNotes: string;
  updatedBy: string;
  status: ReportStatus;
  createdAt: string;
  updatedAt: string;
}

export interface EventReportPayload {
  eventName: string;
  eventDate: string;
  areaPic: string;
  picName?: string;
  malamItems: ReportItemRow[];
  pagiItems: ReportItemRow[];
  generalNotes?: string;
  updatedBy: string;
  status?: ReportStatus;
}

export interface ReportsListResponse {
  reports: EventReport[];
  mode: "sheets" | "demo";
  pinRequired: boolean;
  crewSuggestions: string[];
}
