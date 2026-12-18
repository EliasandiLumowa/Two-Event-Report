import { EventReport, EventReportPayload, ReportItemRow } from "@/types/report";

const ENGLISH_MONTHS = [
  "JANUARY",
  "FEBRUARY",
  "MARCH",
  "APRIL",
  "MAY",
  "JUNE",
  "JULY",
  "AUGUST",
  "SEPTEMBER",
  "OCTOBER",
  "NOVEMBER",
  "DECEMBER",
];

export function formatPdfDate(isoDate: string): string {
  if (!isoDate) return "";
  const parts = isoDate.split("-");
  if (parts.length !== 3) return isoDate.toUpperCase();
  const year = parts[0];
  const monthIdx = Number(parts[1]) - 1;
  const day = Number(parts[2]);
  if (monthIdx < 0 || monthIdx > 11 || Number.isNaN(day)) {
    return isoDate.toUpperCase();
  }
  return `${day} ${ENGLISH_MONTHS[monthIdx]} ${year}`;
}

export function formatDisplayDate(isoDate: string): string {
  if (!isoDate) return "-";
  const d = new Date(`${isoDate}T00:00:00+08:00`);
  if (Number.isNaN(d.getTime())) return isoDate;
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Makassar",
  }).format(d);
}

export function formatDateTimeWita(iso: string): string {
  if (!iso) return "-";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Asia/Makassar",
  }).format(d) + " WITA";
}

function emptySlots(count: number): string[] {
  return Array.from({ length: count }, () => "");
}

export function createDefaultMalamItems(): ReportItemRow[] {
  return [
    {
      key: "papan_panjang",
      label: "PAPAN PANJANG",
      total: "7",
      mode: "slots",
      columns: 4,
      crewSlots: emptySlots(7),
    },
    {
      key: "ht",
      label: "HT",
      total: "17",
      mode: "slots",
      columns: 4,
      crewSlots: emptySlots(17),
    },
    {
      key: "saramonic",
      label: "SARAMONIC",
      total: "5",
      mode: "slots",
      columns: 5,
      crewSlots: emptySlots(5),
    },
    {
      key: "megaphone",
      label: "MEGAPHONE",
      total: "",
      mode: "slots",
      columns: 5,
      crewSlots: emptySlots(5),
    },
    {
      key: "vip_sign",
      label: "VIP SIGN (2 Acrylic)",
      total: "10",
      mode: "text",
      crewSlots: [],
      noteText: "",
    },
    {
      key: "family_sign",
      label: "FAMILY SIGN (2 Acrylic)",
      total: "10",
      mode: "text",
      crewSlots: [],
      noteText: "",
    },
    {
      key: "papan_cue_card",
      label: "PAPAN CUE CARD",
      total: "2",
      mode: "text",
      crewSlots: [],
      noteText: "",
    },
    {
      key: "outfit_malam",
      label: "OUTFIT MALAM:",
      subLabel: "",
      total: "17",
      mode: "slots",
      columns: 4,
      crewSlots: emptySlots(17),
    },
  ];
}

export function createDefaultPagiItems(): ReportItemRow[] {
  return [
    {
      key: "totebag",
      label: "TOTEBAG",
      total: "5",
      mode: "slots",
      columns: 2,
      crewSlots: emptySlots(5),
    },
    {
      key: "kipas",
      label: "KIPAS",
      total: "",
      mode: "slots",
      columns: 2,
      crewSlots: emptySlots(4),
    },
    {
      key: "payung",
      label: "PAYUNG",
      total: "",
      mode: "text",
      crewSlots: [],
      noteText: "",
    },
    {
      key: "outfit_pagi_cewek",
      label: "OUTFIT PAGI CEWEK:",
      subLabel: "",
      total: "2",
      mode: "shared_parent",
      columns: 2,
      crewSlots: emptySlots(8),
    },
    {
      key: "outfit_pagi_cowok",
      label: "OUTFIT PAGI COWOK:",
      subLabel: "",
      total: "4",
      mode: "shared_child",
      crewSlots: [],
    },
    {
      key: "dll",
      label: "DLL:",
      subLabel: "",
      total: "",
      mode: "text",
      crewSlots: [],
      noteText: "",
    },
  ];
}

export function createEmptyReportPayload(): EventReportPayload {
  const now = new Date();
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, "0");
  const dd = String(now.getDate()).padStart(2, "0");
  return {
    eventName: "",
    eventDate: `${yyyy}-${mm}-${dd}`,
    areaPic: "Area 1",
    picName: "",
    malamItems: createDefaultMalamItems(),
    pagiItems: createDefaultPagiItems(),
    generalNotes: "",
    updatedBy: "",
    status: "FINAL",
  };
}

export function createSampleDenisDeboraReport(): EventReport {
  return {
    id: "rpt_sample_denis_debora",
    eventName: "DENIS DEBORA",
    eventDate: "2026-12-19",
    areaPic: "Area 1",
    picName: "",
    malamItems: createDefaultMalamItems(),
    pagiItems: createDefaultPagiItems(),
    generalNotes: "Contoh template awal sesuai format EVENT REPORT TWO.pdf. Silakan klik Edit atau buat laporan baru.",
    updatedBy: "Admin TWO",
    status: "DRAFT",
    createdAt: "2026-12-18T07:00:00.000Z",
    updatedAt: "2026-12-18T07:00:00.000Z",
  };
}

export function sanitizeFilename(name: string): string {
  return name
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "") || "EVENT";
}

export function getPdfFilename(report: Pick<EventReport, "eventName" | "eventDate">): string {
  return `EVENT-REPORT-TWO-${sanitizeFilename(report.eventName)}-${report.eventDate}.pdf`;
}

/** Format ringkasan rapi untuk dikirim ke Grup WhatsApp bersama PDF */
export function buildWhatsAppSummary(report: EventReport): string {
  const lines: string[] = [
    `*EVENT REPORT — TWO The Wedding Organizer*`,
    `Event: *${report.eventName.toUpperCase()}*`,
    `Tanggal: ${formatPdfDate(report.eventDate)}`,
    `Area: ${report.areaPic}${report.picName ? ` (${report.picName})` : ""}`,
    ``,
    `*LIST PROPERTY MALAM TWO*`,
  ];

  for (const row of report.malamItems) {
    const filled = row.crewSlots.filter((s) => s.trim().length > 0);
    const totalStr = row.total.trim() || "-";
    let line = `• ${row.label}${row.subLabel ? ` (${row.subLabel})` : ""}: ${totalStr}`;
    if (filled.length > 0) line += ` [${filled.length} crew: ${filled.join(", ")}]`;
    if (row.noteText?.trim()) line += ` — ${row.noteText.trim()}`;
    lines.push(line);
  }

  lines.push(``, `*LIST PROPERTI PAGI TWO*`);
  for (const row of report.pagiItems) {
    const filled = row.crewSlots.filter((s) => s.trim().length > 0);
    const totalStr = row.total.trim() || "-";
    let line = `• ${row.label}${row.subLabel ? ` (${row.subLabel})` : ""}: ${totalStr}`;
    if (row.mode === "shared_parent" && filled.length > 0) {
      line += ` [Outfit Pagi Crew: ${filled.join(", ")}]`;
    } else if (row.mode === "slots" && filled.length > 0) {
      line += ` [${filled.length} crew: ${filled.join(", ")}]`;
    }
    if (row.noteText?.trim()) line += ` — ${row.noteText.trim()}`;
    lines.push(line);
  }

  if (report.generalNotes.trim()) {
    lines.push(``, `Catatan: ${report.generalNotes.trim()}`);
  }
  lines.push(``, `Diupdate oleh: ${report.updatedBy || "-"}`);
  return lines.join("\n");
}

/** Membagi array slot 1..N ke dalam `columns` kolom vertikal persis seperti template PDF */
export function distributeSlotsIntoColumns(
  slots: string[],
  columns: number
): Array<Array<{ index: number; value: string }>> {
  const safeCols = Math.max(1, columns);
  const perCol = Math.ceil(slots.length / safeCols);
  const result: Array<Array<{ index: number; value: string }>> = [];
  for (let c = 0; c < safeCols; c++) {
    const start = c * perCol;
    const end = start + perCol;
    const slice = slots.slice(start, end).map((value, i) => ({
      index: start + i + 1,
      value,
    }));
    result.push(slice);
  }
  return result;
}

/** Khusus distribusi identik PDF asli (mis. PAPAN PANJANG 7 -> [2,2,2,1], HT 17 -> [5,4,4,4], TOTEBAG 5 -> [3,2]) */
export function distributeSlotsLikePdf(
  key: string,
  slots: string[],
  columns: number
): Array<Array<{ index: number; value: string }>> {
  const n = slots.length;
  const fixedMaps: Record<string, number[]> = {
    papan_panjang: [2, 2, 2, 1],
    ht: [5, 4, 4, 4],
    outfit_malam: [5, 4, 4, 4],
    saramonic: [1, 1, 1, 1, 1],
    megaphone: [1, 1, 1, 1, 1],
    totebag: [3, 2],
    kipas: [2, 2],
    outfit_pagi_cewek: [4, 4],
  };

  const preset = fixedMaps[key];
  if (preset && preset.reduce((a, b) => a + b, 0) === n) {
    const result: Array<Array<{ index: number; value: string }>> = [];
    let cursor = 0;
    for (const count of preset) {
      result.push(
        slots.slice(cursor, cursor + count).map((value, idx) => ({
          index: cursor + idx + 1,
          value,
        }))
      );
      cursor += count;
    }
    return result;
  }
  return distributeSlotsIntoColumns(slots, columns);
}

export function extractUniqueCrewNames(reports: EventReport[]): string[] {
  const set = new Set<string>();
  for (const r of reports) {
    for (const row of [...r.malamItems, ...r.pagiItems]) {
      for (const name of row.crewSlots) {
        const clean = name.trim();
        if (clean) set.add(clean);
      }
    }
    if (r.picName?.trim()) set.add(r.picName.trim());
    if (r.updatedBy?.trim()) set.add(r.updatedBy.trim());
  }
  return Array.from(set).sort((a, b) => a.localeCompare(b, "id"));
}
