import { NextResponse } from "next/server";
import { initClient } from "@/app/lib/whatsapp";

export async function POST() {
  try {
    await initClient();
    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error("Error starting WhatsApp client:", error);
    return NextResponse.json(
      { error: "Gagal memulai WhatsApp client" },
      { status: 500 },
    );
  }
}
