import { MessageMedia } from "whatsapp-web.js";
import { getClient } from "./whatsapp";

/**
 * Kirim gambar + caption ke WhatsApp
 * @param targetNumbers - Array nomor tujuan (format: 628xxx)
 */
export async function sendToWhatsApp(
  targetNumbers: string[],
  imageBase64: string,
  mimeType: string,
  caption: string,
): Promise<{ success: string[]; failed: { number: string; error: string }[] }> {
  const client = getClient();

  if (!client) {
    throw new Error("WhatsApp client not initialized");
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
