import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { isPinRequired, verifyRequestPin } from "@/lib/auth";
import { getReportById, softDeleteReport, updateReport } from "@/lib/sheets";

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

const updateSchema = z.object({
  eventName: z.string().trim().min(1, "Nama event / pengantin wajib diisi"),
  eventDate: z.string().trim().regex(/^\d{4}-\d{2}-\d{2}$/, "Format tanggal harus YYYY-MM-DD"),
  areaPic: z.string().trim().min(1, "Area wajib diisi"),
  picName: z.string().optional(),
  malamItems: z.array(itemRowSchema).min(1),
  pagiItems: z.array(itemRowSchema).min(1),
  generalNotes: z.string().optional(),
  updatedBy: z.string().trim().min(1, "Nama pengedit wajib diisi"),
  status: z.enum(["FINAL", "DRAFT"]).optional(),
});

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const { report, mode } = await getReportById(id);
    if (!report) {
      return NextResponse.json({ error: "Laporan tidak ditemukan." }, { status: 404 });
    }
    return NextResponse.json({ report, mode, pinRequired: isPinRequired() });
  } catch (error) {
    console.error("GET /api/reports/[id] error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Gagal mengambil laporan." },
      { status: 500 }
    );
  }
}

export async function PUT(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  if (!verifyRequestPin(req)) {
    return NextResponse.json({ error: "PIN tim diperlukan atau tidak valid." }, { status: 401 });
  }

  try {
    const { id } = await context.params;
    const json = await req.json();
    const parsed = updateSchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Data edit tidak valid.", issues: parsed.error.issues },
        { status: 400 }
      );
    }

    const { report, mode } = await updateReport(id, parsed.data);
    if (!report) {
      return NextResponse.json({ error: "Laporan tidak ditemukan." }, { status: 404 });
    }
    return NextResponse.json({ report, mode });
  } catch (error) {
    console.error("PUT /api/reports/[id] error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Gagal mengedit laporan." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  if (!verifyRequestPin(req)) {
    return NextResponse.json({ error: "PIN tim diperlukan atau tidak valid." }, { status: 401 });
  }

  try {
    const { id } = await context.params;
    const actor = req.nextUrl.searchParams.get("actor") || "Admin";
    const { deleted, mode } = await softDeleteReport(id, actor);
    if (!deleted) {
      return NextResponse.json({ error: "Laporan tidak ditemukan." }, { status: 404 });
    }
    return NextResponse.json({ deleted: true, mode });
  } catch (error) {
    console.error("DELETE /api/reports/[id] error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Gagal menghapus laporan." },
      { status: 500 }
    );
  }
}
