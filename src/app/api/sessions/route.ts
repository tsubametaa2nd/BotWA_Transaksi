import { NextResponse } from "next/server";
import { getAllSessions } from "@/app/lib/whatsapp-multi";

/**
 * GET /api/sessions - List all WhatsApp sessions
 */
export async function GET() {
  try {
    const sessions = getAllSessions();
    return NextResponse.json({ sessions });
  } catch (error: unknown) {
    const err = error as Error;
    console.error("Error getting sessions:", err);
    return NextResponse.json(
      { error: "Gagal mendapatkan daftar session" },
      { status: 500 },
    );
  }
}
