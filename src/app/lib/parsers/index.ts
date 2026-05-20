import { Platform, TransferDetail } from "@/types/transfer";
import { parseGoPay, detectGoPay, formatGoPay } from "./gopay";
// import { parseBCA, detectBCA, formatBCA } from './bca'; // tambah nanti

interface Parser {
  detect: (visionText: string) => boolean; // Apakah gambar ini platform ini?
  parse: (imageBase64: string, mimeType: string) => Promise<TransferDetail>;
  formatCaption: (detail: TransferDetail) => string;
}

// Daftarkan parser di sini — urutan penting, yang paling spesifik duluan
export const parsers: Record<string, Parser> = {
  gopay: {
    detect: detectGoPay,
    parse: parseGoPay,
    formatCaption: formatGoPay,
  },
  // bca: { detect: detectBCA, parse: parseBCA, formatCaption: formatBCA },
};

/**
 * Deteksi platform dari teks yang dibaca oleh vision AI
 */
export function detectPlatform(visionText: string): Platform {
  for (const [name, parser] of Object.entries(parsers)) {
    if (parser.detect(visionText)) return name as Platform;
  }
  return "unknown";
}
