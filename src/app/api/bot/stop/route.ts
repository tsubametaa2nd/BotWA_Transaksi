import { NextResponse } from "next/server";
import { disconnectClient } from "@/app/lib/whatsapp";

export async function POST() {
  try {
    await disconnectClient();
    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error("Error stopping WhatsApp client:", error);
    return NextResponse.json(
      { error: "Gagal menghentikan WhatsApp client" },
      { status: 500 },
    );
  }
}
