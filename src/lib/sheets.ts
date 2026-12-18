import { google } from "googleapis";
import { EventReport, EventReportPayload, ReportItemRow } from "@/types/report";
import {
  createDefaultMalamItems,
  createDefaultPagiItems,
  createSampleDenisDeboraReport,
} from "./template";
import dns from "node:dns";
dns.setDefaultResultOrder("ipv4first");

const SHEET_NAME = process.env.GOOGLE_SHEET_NAME?.trim() || "EventReports";
const AUDIT_SHEET_NAME = process.env.GOOGLE_AUDIT_SHEET_NAME?.trim() || "EditHistory";

/**
 * Header kolom Google Sheet `EventReports`.
 * Selain menyimpan malam_json & pagi_json (agar daftar nama crew utuh 100%),
 * kami juga menaruh kolom ringkasan total agar admin mudah cek/filter langsung di Google Sheets.
 */
const MAIN_HEADERS = [
  "id",
  "event_name",
  "event_date",
  "area_pic",
  "pic_name",
  "total_papan_panjang",
  "total_ht",
  "total_saramonic",
  "total_megaphone",
  "total_vip_sign",
  "total_family_sign",
  "total_cue_card",
  "total_outfit_malam",
  "total_totebag",
  "total_kipas",
  "total_payung",
  "total_outfit_pagi_cewek",
  "total_outfit_pagi_cowok",
  "malam_json",
  "pagi_json",
  "general_notes",
  "updated_by",
  "status",
  "created_at",
  "updated_at",
];

const AUDIT_HEADERS = [
  "timestamp",
  "report_id",
  "event_name",
  "action",
  "actor",
  "summary",
];

export function isSheetsConfigured(): boolean {
  return Boolean(
    process.env.GOOGLE_SPREADSHEET_ID?.trim() &&
      process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL?.trim() &&
      process.env.GOOGLE_PRIVATE_KEY?.trim()
  );
}

// Store fallback in-memory untuk development lokal sebelum Google Sheets dikonfigurasi
declare global {
  // eslint-disable-next-line no-var
  var __twoReportsDemoStore: EventReport[] | undefined;
}

function getDemoStore(): EventReport[] {
  if (!globalThis.__twoReportsDemoStore) {
    globalThis.__twoReportsDemoStore = [createSampleDenisDeboraReport()];
  }
  return globalThis.__twoReportsDemoStore;
}

function getSheetsClient() {
  const email = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL?.trim();
  const privateKey = process.env.GOOGLE_PRIVATE_KEY?.replace(/\\n/g, "\n");
  const spreadsheetId = process.env.GOOGLE_SPREADSHEET_ID?.trim();

  if (!email || !privateKey || !spreadsheetId) {
    throw new Error("Kredensial Google Sheets belum lengkap di environment variables.");
  }

  const auth = new google.auth.JWT({
    email,
    key: privateKey,
    scopes: ["https://www.googleapis.com/auth/spreadsheets"],
  });

  return {
    sheets: google.sheets({ version: "v4", auth }),
    spreadsheetId,
  };
}

let sheetsInitialized = false;

async function ensureSheetTabsAndHeaders() {
  if (sheetsInitialized) return;
  const { sheets, spreadsheetId } = getSheetsClient();
  const meta = await sheets.spreadsheets.get({ spreadsheetId });
  const existingTitles = new Set(
    (meta.data.sheets || []).map((s) => s.properties?.title).filter(Boolean) as string[]
  );

  const requests: Array<{ addSheet: { properties: { title: string } } }> = [];
  if (!existingTitles.has(SHEET_NAME)) {
    requests.push({ addSheet: { properties: { title: SHEET_NAME } } });
  }
  if (!existingTitles.has(AUDIT_SHEET_NAME)) {
    requests.push({ addSheet: { properties: { title: AUDIT_SHEET_NAME } } });
  }
  if (requests.length > 0) {
    await sheets.spreadsheets.batchUpdate({
      spreadsheetId,
      requestBody: { requests },
    });
  }

  const mainHeaderRes = await sheets.spreadsheets.values.get({
    spreadsheetId,
    range: `${SHEET_NAME}!A1:Y1`,
  });
  if (!mainHeaderRes.data.values || mainHeaderRes.data.values.length === 0) {
    await sheets.spreadsheets.values.update({
      spreadsheetId,
      range: `${SHEET_NAME}!A1:Y1`,
      valueInputOption: "RAW",
      requestBody: { values: [MAIN_HEADERS] },
    });
  }

  const auditHeaderRes = await sheets.spreadsheets.values.get({
    spreadsheetId,
    range: `${AUDIT_SHEET_NAME}!A1:F1`,
  });
  if (!auditHeaderRes.data.values || auditHeaderRes.data.values.length === 0) {
    await sheets.spreadsheets.values.update({
      spreadsheetId,
      range: `${AUDIT_SHEET_NAME}!A1:F1`,
      valueInputOption: "RAW",
      requestBody: { values: [AUDIT_HEADERS] },
    });
  }

  sheetsInitialized = true;
}

function getItemTotal(items: ReportItemRow[], key: string): string {
  return items.find((item) => item.key === key)?.total ?? "";
}

function reportToRow(report: EventReport): string[] {
  return [
    report.id,
    report.eventName,
    report.eventDate,
    report.areaPic,
    report.picName,
    getItemTotal(report.malamItems, "papan_panjang"),
    getItemTotal(report.malamItems, "ht"),
    getItemTotal(report.malamItems, "saramonic"),
    getItemTotal(report.malamItems, "megaphone"),
    getItemTotal(report.malamItems, "vip_sign"),
    getItemTotal(report.malamItems, "family_sign"),
    getItemTotal(report.malamItems, "papan_cue_card"),
    getItemTotal(report.malamItems, "outfit_malam"),
    getItemTotal(report.pagiItems, "totebag"),
    getItemTotal(report.pagiItems, "kipas"),
    getItemTotal(report.pagiItems, "payung"),
    getItemTotal(report.pagiItems, "outfit_pagi_cewek"),
    getItemTotal(report.pagiItems, "outfit_pagi_cowok"),
    JSON.stringify(report.malamItems),
    JSON.stringify(report.pagiItems),
    report.generalNotes,
    report.updatedBy,
    report.status,
    report.createdAt,
    report.updatedAt,
  ];
}

function safeParseItems(raw: string | undefined, fallback: () => ReportItemRow[]): ReportItemRow[] {
  if (!raw) return fallback();
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : fallback();
  } catch {
    return fallback();
  }
}

function rowToReport(row: string[]): EventReport | null {
  if (!row || !row[0]) return null;
  const status = row[22] || "FINAL";
  if (status === "DELETED") return null;

  return {
    id: row[0],
    eventName: row[1] || "",
    eventDate: row[2] || "",
    areaPic: row[3] || "Area 1",
    picName: row[4] || "",
    malamItems: safeParseItems(row[18], createDefaultMalamItems),
    pagiItems: safeParseItems(row[19], createDefaultPagiItems),
    generalNotes: row[20] || "",
    updatedBy: row[21] || "",
    status: status === "DRAFT" ? "DRAFT" : "FINAL",
    createdAt: row[23] || "",
    updatedAt: row[24] || "",
  };
}

async function appendAuditLog(
  reportId: string,
  eventName: string,
  action: "CREATE" | "UPDATE" | "DELETE",
  actor: string,
  summary: string
) {
  if (!isSheetsConfigured()) return;
  try {
    const { sheets, spreadsheetId } = getSheetsClient();
    await sheets.spreadsheets.values.append({
      spreadsheetId,
      range: `${AUDIT_SHEET_NAME}!A:F`,
      valueInputOption: "RAW",
      requestBody: {
        values: [[new Date().toISOString(), reportId, eventName, action, actor || "-", summary]],
      },
    });
  } catch (err) {
    console.error("Gagal menulis EditHistory:", err);
  }
}

function generateId(eventDate: string): string {
  const datePart = (eventDate || "").replace(/-/g, "") || "00000000";
  const rand = Math.random().toString(36).slice(2, 8);
  return `rpt_${datePart}_${rand}`;
}

export async function listReports(): Promise<{ reports: EventReport[]; mode: "sheets" | "demo" }> {
  if (!isSheetsConfigured()) {
    const sorted = [...getDemoStore()].sort((a, b) => b.eventDate.localeCompare(a.eventDate) || b.updatedAt.localeCompare(a.updatedAt));
    return { reports: sorted, mode: "demo" };
  }

  await ensureSheetTabsAndHeaders();
  const { sheets, spreadsheetId } = getSheetsClient();
  const res = await sheets.spreadsheets.values.get({
    spreadsheetId,
    range: `${SHEET_NAME}!A2:Y`,
  });

  const rows = res.data.values || [];
  const reports = rows
    .map((r) => rowToReport(r as string[]))
    .filter((item): item is EventReport => item !== null)
    .sort((a, b) => b.eventDate.localeCompare(a.eventDate) || b.updatedAt.localeCompare(a.updatedAt));

  return { reports, mode: "sheets" };
}

export async function getReportById(id: string): Promise<{ report: EventReport | null; mode: "sheets" | "demo" }> {
  if (!isSheetsConfigured()) {
    return {
      report: getDemoStore().find((r) => r.id === id) || null,
      mode: "demo",
    };
  }

  const { reports } = await listReports();
  return { report: reports.find((r) => r.id === id) || null, mode: "sheets" };
}

export async function createReport(payload: EventReportPayload): Promise<{ report: EventReport; mode: "sheets" | "demo" }> {
  const now = new Date().toISOString();
  const report: EventReport = {
    id: generateId(payload.eventDate),
    eventName: payload.eventName.trim().toUpperCase(),
    eventDate: payload.eventDate.trim(),
    areaPic: payload.areaPic.trim() || "Area 1",
    picName: (payload.picName || "").trim(),
    malamItems: payload.malamItems,
    pagiItems: payload.pagiItems,
    generalNotes: (payload.generalNotes || "").trim(),
    updatedBy: payload.updatedBy.trim(),
    status: payload.status || "FINAL",
    createdAt: now,
    updatedAt: now,
  };

  if (!isSheetsConfigured()) {
    getDemoStore().unshift(report);
    return { report, mode: "demo" };
  }

  await ensureSheetTabsAndHeaders();
  const { sheets, spreadsheetId } = getSheetsClient();
  await sheets.spreadsheets.values.append({
    spreadsheetId,
    range: `${SHEET_NAME}!A:Y`,
    valueInputOption: "RAW",
    requestBody: { values: [reportToRow(report)] },
  });

  await appendAuditLog(report.id, report.eventName, "CREATE", report.updatedBy, `Area: ${report.areaPic}, Tanggal: ${report.eventDate}`);
  return { report, mode: "sheets" };
}

export async function updateReport(id: string, payload: EventReportPayload): Promise<{ report: EventReport | null; mode: "sheets" | "demo" }> {
  const now = new Date().toISOString();

  if (!isSheetsConfigured()) {
    const store = getDemoStore();
    const idx = store.findIndex((r) => r.id === id);
    if (idx === -1) return { report: null, mode: "demo" };
    const existing = store[idx];
    const updated: EventReport = {
      ...existing,
      eventName: payload.eventName.trim().toUpperCase(),
      eventDate: payload.eventDate.trim(),
      areaPic: payload.areaPic.trim() || "Area 1",
      picName: (payload.picName || "").trim(),
      malamItems: payload.malamItems,
      pagiItems: payload.pagiItems,
      generalNotes: (payload.generalNotes || "").trim(),
      updatedBy: payload.updatedBy.trim(),
      status: payload.status || existing.status,
      updatedAt: now,
    };
    store[idx] = updated;
    return { report: updated, mode: "demo" };
  }

  await ensureSheetTabsAndHeaders();
  const { sheets, spreadsheetId } = getSheetsClient();
  const res = await sheets.spreadsheets.values.get({
    spreadsheetId,
    range: `${SHEET_NAME}!A2:Y`,
  });

  const rows = (res.data.values || []) as string[][];
  const rowIndex = rows.findIndex((r) => r[0] === id && r[22] !== "DELETED");
  if (rowIndex === -1) return { report: null, mode: "sheets" };

  const existing = rowToReport(rows[rowIndex]);
  if (!existing) return { report: null, mode: "sheets" };

  const updated: EventReport = {
    ...existing,
    eventName: payload.eventName.trim().toUpperCase(),
    eventDate: payload.eventDate.trim(),
    areaPic: payload.areaPic.trim() || "Area 1",
    picName: (payload.picName || "").trim(),
    malamItems: payload.malamItems,
    pagiItems: payload.pagiItems,
    generalNotes: (payload.generalNotes || "").trim(),
    updatedBy: payload.updatedBy.trim(),
    status: payload.status || existing.status,
    updatedAt: now,
  };

  const sheetRowNumber = rowIndex + 2; // A1 = header, index 0 = row 2
  await sheets.spreadsheets.values.update({
    spreadsheetId,
    range: `${SHEET_NAME}!A${sheetRowNumber}:Y${sheetRowNumber}`,
    valueInputOption: "RAW",
    requestBody: { values: [reportToRow(updated)] },
  });

  await appendAuditLog(updated.id, updated.eventName, "UPDATE", updated.updatedBy, `Edit laporan (${updated.areaPic})`);
  return { report: updated, mode: "sheets" };
}

export async function softDeleteReport(id: string, actor = "Admin"): Promise<{ deleted: boolean; mode: "sheets" | "demo" }> {
  if (!isSheetsConfigured()) {
    const store = getDemoStore();
    const idx = store.findIndex((r) => r.id === id);
    if (idx === -1) return { deleted: false, mode: "demo" };
    store.splice(idx, 1);
    return { deleted: true, mode: "demo" };
  }

  await ensureSheetTabsAndHeaders();
  const { sheets, spreadsheetId } = getSheetsClient();
  const res = await sheets.spreadsheets.values.get({
    spreadsheetId,
    range: `${SHEET_NAME}!A2:Y`,
  });

  const rows = (res.data.values || []) as string[][];
  const rowIndex = rows.findIndex((r) => r[0] === id && r[22] !== "DELETED");
  if (rowIndex === -1) return { deleted: false, mode: "sheets" };

  const sheetRowNumber = rowIndex + 2;
  const now = new Date().toISOString();
  await sheets.spreadsheets.values.update({
    spreadsheetId,
    range: `${SHEET_NAME}!W${sheetRowNumber}:Y${sheetRowNumber}`,
    valueInputOption: "RAW",
    requestBody: { values: [["DELETED", rows[rowIndex][23] || now, now]] },
  });

  await appendAuditLog(id, rows[rowIndex][1] || "", "DELETE", actor, "Soft delete (bisa dipulihkan langsung dari Spreadsheet)");
  return { deleted: true, mode: "sheets" };
}
