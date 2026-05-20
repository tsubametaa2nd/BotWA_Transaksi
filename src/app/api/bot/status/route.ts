import { NextResponse } from "next/server";
import { getStatus } from "@/app/lib/whatsapp";

export async function GET() {
  try {
    const status = getStatus();
    return NextResponse.json(status);
  } catch (error: any) {
    console.error("Error getting WhatsApp status:", error);
    return NextResponse.json(
      { error: "Gagal mendapatkan status WhatsApp" },
      { status: 500 },
    );
  }
}
