// Platform yang didukung
export type Platform = "gopay" | "bca" | "mandiri" | "dana" | "ovo" | "unknown";

// Data mentah hasil ekstraksi — field disesuaikan per platform
// Semua field optional karena tidak semua platform punya semua field
export interface TransferDetail {
  platform: Platform;
  namaPenerima: string | null; // Nama lengkap penerima
  nomorPenerima: string | null; // Format: "DANA 628xxx" / "BCA 1234xxx" / dll
  nominal: string | null; // Jumlah yang dikirim (BUKAN total termasuk admin)
  pesan: string | null; // Catatan/pesan dari pengirim
  tanggal: string | null;
  jam: string | null;
  idTransaksi: string | null;
  metodePembayaran: string | null; // "GoPay Saldo", "BCA Virtual Account", dll
  status: string | null; // "Selesai", "Berhasil", dll
}

// Output final dari analyzer — yang dikirim ke frontend
export interface AnalyzeResult {
  platform: Platform;
  detail: TransferDetail;
  caption: string; // Caption siap kirim, sudah diformat
}

// Log entry untuk riwayat pengiriman
export interface LogEntry {
  timestamp: string;
  platform: Platform;
  namaPenerima: string | null;
  nominal: string | null;
  targetNumbers: string[]; // Array nomor yang dikirim
  status: "success" | "partial" | "failed";
  successCount?: number;
  failedCount?: number;
  error?: string;
}
