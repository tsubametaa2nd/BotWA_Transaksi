import { NextRequest, NextResponse } from "next/server";
import { createSession } from "@/app/lib/whatsapp-multi";

/**
 * POST /api/sessions/create - Create new WhatsApp session
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { phoneNumber } = body;

    if (!phoneNumber) {
      return NextResponse.json(
        { error: "Nomor telepon tidak boleh kosong" },
        { status: 400 },
      );
    }

    // Validasi format nomor (628xxx)
    if (!phoneNumber.match(/^628\d{8,12}$/)) {
      return NextResponse.json(
        { error: "Format nomor tidak valid. Gunakan format 628xxx" },
        { status: 400 },
      );
    }

    const session = await createSession(phoneNumber);

    return NextResponse.json({
      sessionId: session.sessionId,
      phoneNumber: session.phoneNumber,
      state: session.state,
      qrCode: session.qrCode,
    });
  } catch (error: unknown) {
    const err = error as Error;
    console.error("Error creating session:", err);
    return NextResponse.json(
      { error: err.message || "Gagal membuat session" },
      { status: 500 },
    );
  }
}
