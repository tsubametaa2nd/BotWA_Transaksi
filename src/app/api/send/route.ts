import { NextRequest, NextResponse } from "next/server";
import { sendToWhatsApp } from "@/app/lib/sender";
import { writeLog } from "@/app/lib/logger";
import { getStatus } from "@/app/lib/whatsapp";
import { LogEntry } from "@/types/transfer";

export async function POST(request: NextRequest) {
  try {
    // Cek status WhatsApp
    const status = getStatus();
    if (status.state !== "connected") {
      return NextResponse.json(
        { error: "WhatsApp belum terhubung" },
        { status: 400 },
      );
    }

    const formData = await request.formData();
    const file = formData.get("image") as File;
    const caption = formData.get("caption") as string;
    const targetNumbersStr = formData.get("targetNumbers") as string;

    if (!file) {
      return NextResponse.json(
        { error: "File gambar tidak ditemukan" },
        { status: 400 },
      );
    }

    if (!caption) {
      return NextResponse.json(
        { error: "Caption tidak boleh kosong" },
        { status: 400 },
      );
    }

    if (!targetNumbersStr) {
      return NextResponse.json(
        { error: "Nomor tujuan tidak boleh kosong" },
        { status: 400 },
      );
    }

    // Parse target numbers (comma separated)
    const targetNumbers = targetNumbersStr
      .split(",")
      .map((n) => n.trim())
      .filter((n) => n.length > 0);

    if (targetNumbers.length === 0) {
      return NextResponse.json(
        { error: "Minimal satu nomor tujuan harus diisi" },
        { status: 400 },
      );
    }

    // Validasi format nomor (harus 628xxx)
    const invalidNumbers = targetNumbers.filter(
      (n) => !n.match(/^628\d{8,12}$/),
    );
    if (invalidNumbers.length > 0) {
      return NextResponse.json(
        {
          error: `Format nomor tidak valid: ${invalidNumbers.join(", ")}. Gunakan format 628xxx`,
        },
        { status: 400 },
      );
    }

    // Konversi ke base64
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    const base64 = buffer.toString("base64");

    // Kirim ke WhatsApp
    const results = await sendToWhatsApp(
      targetNumbers,
      base64,
      file.type,
      caption,
    );

    // Tulis log
    const logEntry: LogEntry = {
      timestamp: new Date().toISOString(),
      platform: "gopay", // TODO: extract from formData if needed
      namaPenerima: null, // TODO: extract from formData if needed
      nominal: null, // TODO: extract from formData if needed
      targetNumbers,
      status:
        results.failed.length === 0
          ? "success"
          : results.success.length === 0
            ? "failed"
            : "partial",
      successCount: results.success.length,
      failedCount: results.failed.length,
      error:
        results.failed.length > 0
          ? `Failed: ${results.failed.map((f) => `${f.number} (${f.error})`).join(", ")}`
          : undefined,
    };
    writeLog(logEntry);

    return NextResponse.json({
      success: true,
      sentAt: logEntry.timestamp,
      results: {
        success: results.success,
        failed: results.failed,
      },
    });
  } catch (error: any) {
    console.error("Error sending message:", error);

    // Tulis log error
    const logEntry: LogEntry = {
      timestamp: new Date().toISOString(),
      platform: "unknown",
      namaPenerima: null,
      nominal: null,
      targetNumbers: [],
      status: "failed",
      error: error.message,
    };
    writeLog(logEntry);

    return NextResponse.json(
      { error: error.message || "Gagal mengirim pesan" },
      { status: 500 },
    );
  }
}
