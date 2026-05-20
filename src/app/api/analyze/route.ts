import { NextRequest, NextResponse } from "next/server";
import { analyzeImage } from "@/app/lib/analyzer";

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get("image") as File;

    if (!file) {
      return NextResponse.json(
        { error: "File gambar tidak ditemukan" },
        { status: 400 },
      );
    }

    // Validasi tipe file
    const validTypes = ["image/jpeg", "image/png", "image/webp"];
    if (!validTypes.includes(file.type)) {
      return NextResponse.json(
        { error: "Tipe file harus JPEG, PNG, atau WebP" },
        { status: 400 },
      );
    }

    // Validasi ukuran (max 5MB)
    const maxSize = 5 * 1024 * 1024;
    if (file.size > maxSize) {
      return NextResponse.json(
        { error: "Ukuran file maksimal 5MB" },
        { status: 400 },
      );
    }

    // Konversi ke base64
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    const base64 = buffer.toString("base64");

    // Analisis gambar
    const result = await analyzeImage(base64, file.type);

    return NextResponse.json(result);
  } catch (error: any) {
    console.error("Error analyzing image:", error);
    return NextResponse.json(
      { error: error.message || "Gagal menganalisis gambar" },
      { status: 500 },
    );
  }
}
