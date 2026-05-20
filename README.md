# WhatsApp Transfer Notifier

Aplikasi web Next.js untuk mengirim notifikasi transfer WhatsApp secara otomatis dengan deteksi platform dan parsing data dari screenshot.

## Fitur

- 📸 Upload screenshot bukti transfer
- 🤖 Deteksi otomatis platform (GoPay, BCA, Mandiri, dll)
- 🔍 Ekstraksi data terstruktur menggunakan AI Vision (OpenRouter)
- ✏️ Edit caption sebelum kirim
- 📱 **Multi-session WhatsApp** - tambah beberapa nomor pengirim
- 👤 **Pilih nomor pengirim** langsung di web
- 👥 **Input nomor penerima** langsung di web (support multiple recipients)
- 💾 **Simpan nomor yang sering digunakan** (localStorage)
- 📊 Riwayat pengiriman dengan status detail
- 🔄 Status koneksi WhatsApp real-time

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **WhatsApp**: whatsapp-web.js
- **AI Vision**: OpenRouter API (Claude 3.5 Sonnet)
- **Styling**: Tailwind CSS
- **State Management**: React hooks + SWR

## Setup

### 1. Install Dependencies

```bash
bun install
```

### 2. Konfigurasi Environment

Buat file `.env.local`:

```env
TARGET_NUMBER=6281234567890
OPENROUTER_API_KEY=sk-or-v1-your-api-key-here
```

- `TARGET_NUMBER`: Nomor WhatsApp tujuan (format: 628xxx tanpa +)
- `OPENROUTER_API_KEY`: API key dari [OpenRouter](https://openrouter.ai/)

### 3. Jalankan Server

```bash
bun run dev
```

Server akan berjalan di `http://localhost:3000`

### 4. Scan QR Code WhatsApp

1. Buka aplikasi di browser
2. Lihat QR code di kolom kanan
3. Scan dengan WhatsApp di HP
4. Tunggu hingga status "Terhubung ✅"

## Cara Pakai

1. **Tambah Nomor WhatsApp Pengirim**
   - Input nomor WhatsApp (format: 628xxx) di panel "WhatsApp Sessions"
   - Klik "Tambah" untuk generate QR code
   - Scan QR code dengan WhatsApp di HP
   - Tunggu status "Terhubung"
   - Klik "Pilih" untuk set sebagai pengirim aktif

2. **Upload Screenshot** - Drag & drop atau klik untuk upload screenshot transfer

3. **Analisis** - Klik tombol "Analisis Gambar" untuk ekstrak data

4. **Review & Edit** - Cek detail transfer dan edit caption jika perlu

5. **Input Nomor Penerima** - Masukkan nomor WhatsApp tujuan (format: 628xxx)
   - Support multiple recipients (kirim ke beberapa nomor sekaligus)
   - Nomor yang sering digunakan akan tersimpan otomatis

6. **Kirim** - Klik "Kirim ke WhatsApp" untuk mengirim notifikasi
   - Pesan akan dikirim dari nomor yang dipilih
   - Ke semua nomor penerima yang diinput

## Struktur Folder

```
/
├── src/app/              # Next.js App Router
│   ├── api/              # API routes
│   │   ├── analyze/      # POST: analisis gambar
│   │   ├── send/         # POST: kirim WhatsApp
│   │   ├── logs/         # GET: riwayat
│   │   └── bot/          # WhatsApp bot endpoints
│   ├── page.tsx          # Halaman utama
│   └── layout.tsx
│
├── lib/                  # Business logic
│   ├── whatsapp.ts       # WhatsApp client singleton
│   ├── sender.ts         # Kirim pesan
│   ├── logger.ts         # Log management
│   ├── analyzer.ts       # Orchestrator analisis
│   └── parsers/          # Parser per platform
│       ├── index.ts      # Registry parser
│       └── gopay.ts      # Parser GoPay
│
├── components/           # React components
│   ├── UploadZone.tsx
│   ├── ExtractedDetail.tsx
│   ├── CaptionEditor.tsx
│   ├── RecipientInput.tsx    # 👈 NEW: Input nomor penerima
│   ├── SendButton.tsx
│   ├── WhatsappStatus.tsx
│   └── LogTable.tsx
│
├── types/
│   └── transfer.ts       # TypeScript types
│
├── config.ts             # Konfigurasi app
├── server.ts             # Custom server
└── CLAUDE.md             # Dokumentasi lengkap
```

## Menambah Parser Baru

Untuk menambah support platform baru (misal BCA):

1. Buat file `lib/parsers/bca.ts`:

```typescript
export function detectBCA(visionText: string): boolean {
  return visionText.toLowerCase().includes("bca");
}

export async function parseBCA(
  imageBase64: string,
  mimeType: string,
): Promise<TransferDetail> {
  // Implementasi parsing BCA
}

export function formatBCA(detail: TransferDetail): string {
  // Format caption untuk BCA
}
```

2. Daftarkan di `lib/parsers/index.ts`:

```typescript
import { parseBCA, detectBCA, formatBCA } from "./bca";

export const parsers: Record<string, Parser> = {
  gopay: { detect: detectGoPay, parse: parseGoPay, formatCaption: formatGoPay },
  bca: { detect: detectBCA, parse: parseBCA, formatCaption: formatBCA },
};
```

## Production Build

```bash
bun run build
bun start
```

## Troubleshooting

### WhatsApp tidak terhubung

- Pastikan scan QR code dengan benar
- Cek folder `.wwebjs_auth/` tidak corrupt
- Restart server jika perlu

### Error saat analisis

- Pastikan OPENROUTER_API_KEY valid
- Cek format gambar (harus JPEG/PNG/WebP)
- Cek ukuran gambar (max 5MB)

### Pesan tidak terkirim

- Pastikan TARGET_NUMBER benar (format 628xxx)
- Pastikan WhatsApp status "Terhubung"
- Cek logs di `logs/log.json`

## License

MIT
