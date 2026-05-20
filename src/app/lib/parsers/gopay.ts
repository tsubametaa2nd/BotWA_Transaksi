import { TransferDetail } from "@/types/transfer";
import { config } from "@/config";

/**
 * Deteksi apakah screenshot ini dari GoPay
 */
export function detectGoPay(visionText: string): boolean {
  const lower = visionText.toLowerCase();
  return lower.includes("gopay") || lower.includes("gojek");
}

/**
 * Parse screenshot GoPay menggunakan OpenRouter Vision API
 */
export async function parseGoPay(
  imageBase64: string,
  mimeType: string,
): Promise<TransferDetail> {
  const response = await fetch(
    "https://openrouter.ai/api/v1/chat/completions",
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${config.openRouterApiKey}`,
        "Content-Type": "application/json",
        "HTTP-Referer": "http://localhost:3000",
        "X-Title": "WhatsApp Transfer Notifier",
      },
      body: JSON.stringify({
        model: config.openRouterModel,
        messages: [
          {
            role: "user",
            content: [
              {
                type: "image_url",
                image_url: {
                  url: `data:${mimeType};base64,${imageBase64}`,
                },
              },
              {
                type: "text",
                text: `Ini adalah screenshot bukti transfer dari aplikasi GoPay.
Ekstrak informasi berikut dan balas HANYA dengan JSON valid, tanpa teks lain.

Panduan ekstraksi:
- "namaPenerima": nama yang ada setelah teks "Ditransfer ke"
- "nomorPenerima": baris tepat di bawah namaPenerima, biasanya format "DANA 628xxx" atau "BCA 123xxx"
- "nominal": ambil dari baris berlabel "Jumlah" di bagian Rincian transaksi — BUKAN dari "Total"
- "pesan": teks yang ada di dalam kotak dengan ikon tanda kutip (")
- "tanggal": dari baris "Tanggal"
- "jam": dari baris "Waktu"
- "idTransaksi": dari baris "ID transaksi"
- "metodePembayaran": dari baris "Metode pembayaran"
- "status": dari baris "Status"

Format JSON:
{
  "platform": "gopay",
  "namaPenerima": "...",
  "nomorPenerima": "...",
  "nominal": "...",
  "pesan": "...",
  "tanggal": "...",
  "jam": "...",
  "idTransaksi": "...",
  "metodePembayaran": "...",
  "status": "..."
}

Jika field tidak ditemukan, isi dengan null.`,
              },
            ],
          },
        ],
        max_tokens: 1024,
        temperature: 0.1,
      }),
    },
  );

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`OpenRouter API error: ${error}`);
  }

  const data = await response.json();
  const text = data.choices?.[0]?.message?.content ?? "{}";

  // Extract JSON from response (in case there's extra text)
  const jsonMatch = text.match(/\{[\s\S]*\}/);
  const jsonText = jsonMatch ? jsonMatch[0] : text;

  const parsed = JSON.parse(jsonText);
  return { ...parsed, platform: "gopay" } as TransferDetail;
}

/**
 * Format caption WhatsApp untuk GoPay
 */
export function formatGoPay(detail: TransferDetail): string {
  const nama = detail.namaPenerima ?? "[nama tidak tersedia]";
  const nomor = detail.nomorPenerima ?? "[nomor tidak tersedia]";
  const nominal = detail.nominal ?? "[nominal tidak tersedia]";
  const pesan = detail.pesan ?? "-";
  const metode = detail.metodePembayaran ?? "GoPay Saldo";

  return `Halo ${nama} (${nomor}), kamu baru saja dikirimkan ${nominal} dari ${metode} Anak Bangsa, dengan Pesan ${pesan}.`;
}
