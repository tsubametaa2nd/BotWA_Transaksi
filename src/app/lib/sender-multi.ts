import { MessageMedia } from "whatsapp-web.js";
import {
  getClientByPhone,
  updateLastActive,
  getSessionByPhone,
} from "./whatsapp-multi";

/**
 * Kirim gambar + caption ke WhatsApp menggunakan nomor pengirim tertentu
 * @param senderPhone - Nomor WA yang dipakai untuk kirim (628xxx)
 * @param targetNumbers - Array nomor tujuan (format: 628xxx)
 */
export async function sendToWhatsAppMulti(
  senderPhone: string,
  targetNumbers: string[],
  imageBase64: string,
  mimeType: string,
  caption: string,
): Promise<{ success: string[]; failed: { number: string; error: string }[] }> {
  // Cek session pengirim
  const session = getSessionByPhone(senderPhone);
  if (!session) {
    throw new Error(
      `Session untuk nomor ${senderPhone} tidak ditemukan. Silakan buat session terlebih dahulu.`,
    );
  }

  if (session.state !== "connected") {
    throw new Error(
      `WhatsApp ${senderPhone} belum terhubung. Status: ${session.state}`,
    );
  }

  const client = getClientByPhone(senderPhone);
  if (!client) {
    throw new Error(`WhatsApp client untuk ${senderPhone} tidak ditemukan`);
  }

  const results = {
    success: [] as string[],
    failed: [] as { number: string; error: string }[],
  };

  const media = new MessageMedia(mimeType, imageBase64);

  for (const number of targetNumbers) {
    try {
      const chatId = `${number}@c.us`;

      // Kirim gambar dengan caption sekaligus (lebih rapi!)
      await client.sendMessage(chatId, media, { caption });

      results.success.push(number);

      // Update last active
      updateLastActive(session.sessionId);

      // Delay antar nomor untuk avoid spam detection
      if (targetNumbers.length > 1) {
        await new Promise((resolve) => setTimeout(resolve, 2000));
      }
    } catch (error) {
      const err = error as Error;
      results.failed.push({
        number,
        error: err.message || "Unknown error",
      });
    }
  }

  return results;
}
