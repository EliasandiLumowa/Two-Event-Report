import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { isPinRequired, verifyRequestPin } from "@/lib/auth";
import { createReport, listReports } from "@/lib/sheets";
import { extractUniqueCrewNames } from "@/lib/template";

export const dynamic = "force-dynamic";

const itemRowSchema = z.object({
  key: z.string().min(1),
  label: z.string().min(1),
  subLabel: z.string().optional(),
  total: z.string(),
  mode: z.enum(["slots", "text", "shared_parent", "shared_child"]),
  columns: z.number().int().min(1).max(6).optional(),
  crewSlots: z.array(z.string()),
  noteText: z.string().optional(),
});

const createSchema = z.object({
  eventName: z.string().trim().min(1, "Nama event / pengantin wajib diisi"),
  eventDate: z.string().trim().regex(/^\d{4}-\d{2}-\d{2}$/, "Format tanggal harus YYYY-MM-DD"),
  areaPic: z.string().trim().min(1, "Area wajib diisi"),
  picName: z.string().optional(),
  malamItems: z.array(itemRowSchema).min(1),
  pagiItems: z.array(itemRowSchema).min(1),
  generalNotes: z.string().optional(),
  updatedBy: z.string().trim().min(1, "Nama penginput wajib diisi"),
  status: z.enum(["FINAL", "DRAFT"]).optional(),
});

export async function GET() {
  try {
    const { reports, mode } = await listReports();
    return NextResponse.json({
      reports,
      mode,
      pinRequired: isPinRequired(),
      crewSuggestions: extractUniqueCrewNames(reports),
    });
  } catch (error) {
    console.error("GET /api/reports error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Gagal membaca data dari Google Sheets." },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  if (!verifyRequestPin(req)) {
    return NextResponse.json({ error: "PIN tim diperlukan atau tidak valid." }, { status: 401 });
  }

  try {
    const json = await req.json();
    const parsed = createSchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Data laporan tidak valid.", issues: parsed.error.issues },
        { status: 400 }
      );
    }

    const { report, mode } = await createReport(parsed.data);
    return NextResponse.json({ report, mode }, { status: 201 });
  } catch (error) {
    console.error("POST /api/reports error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Gagal menyimpan laporan." },
      { status: 500 }
    );
  }
}
