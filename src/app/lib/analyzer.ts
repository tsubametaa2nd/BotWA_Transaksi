import { detectPlatform, parsers } from "./parsers/index";
import { AnalyzeResult } from "@/types/transfer";
import { config } from "@/config";

/**
 * Analisis gambar transfer:
 * 1. Deteksi platform (GoPay, BCA, dll)
 * 2. Parse data dengan parser spesifik
 * 3. Generate caption
 */
export async function analyzeImage(
  imageBase64: string,
  mimeType: string,
): Promise<AnalyzeResult> {
  // Step 1: Deteksi platform — minta AI baca teks dari gambar dulu
  const detectResponse = await fetch(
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
                text: "Sebutkan semua teks penting yang kamu baca dari gambar ini. Fokus pada nama platform, bank, atau dompet digital yang terlihat.",
              },
            ],
          },
        ],
        max_tokens: 200,
        temperature: 0.1,
      }),
    },
  );

  if (!detectResponse.ok) {
    const error = await detectResponse.text();
    throw new Error(`OpenRouter API error: ${error}`);
  }

  const detectData = await detectResponse.json();
  const visionText = detectData.choices?.[0]?.message?.content ?? "";
  const platform = detectPlatform(visionText);

  // Step 2: Jalankan parser spesifik platform
  if (platform === "unknown" || !parsers[platform]) {
    throw new Error(
      `Platform tidak dikenali dari teks: ${visionText.slice(0, 100)}`,
    );
  }

  const detail = await parsers[platform].parse(imageBase64, mimeType);
  const caption = parsers[platform].formatCaption(detail);

  return { platform, detail, caption };
}
