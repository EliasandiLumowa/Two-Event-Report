import { NextRequest, NextResponse } from "next/server";
import { isPinRequired, verifyPinString } from "@/lib/auth";

export async function GET() {
  return NextResponse.json({ pinRequired: isPinRequired() });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const valid = verifyPinString(typeof body?.pin === "string" ? body.pin : "");
    if (!valid) {
      return NextResponse.json({ valid: false, message: "PIN salah." }, { status: 401 });
    }
    return NextResponse.json({ valid: true });
  } catch {
    return NextResponse.json({ valid: false, message: "Request tidak valid." }, { status: 400 });
  }
}
