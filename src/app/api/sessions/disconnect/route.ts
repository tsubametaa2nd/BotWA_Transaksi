import { NextRequest, NextResponse } from "next/server";
import { disconnectSession } from "@/app/lib/whatsapp-multi";

/**
 * POST /api/sessions/disconnect - Disconnect WhatsApp session
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { sessionId } = body;

    if (!sessionId) {
      return NextResponse.json(
        { error: "Session ID tidak boleh kosong" },
        { status: 400 },
      );
    }

    await disconnectSession(sessionId);

    return NextResponse.json({ success: true });
  } catch (error: unknown) {
    const err = error as Error;
    console.error("Error disconnecting session:", err);
    return NextResponse.json(
      { error: err.message || "Gagal disconnect session" },
      { status: 500 },
    );
  }
}
