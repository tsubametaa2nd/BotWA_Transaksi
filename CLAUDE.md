# WhatsApp Transfer Notifier — CLAUDE.md

Panduan ini digunakan oleh Claude Code untuk memahami arsitektur, konvensi, dan aturan proyek ini secara menyeluruh.

---

## Ringkasan Proyek

Aplikasi web Next.js yang memungkinkan user:
1. Upload screenshot bukti transfer dari berbagai platform (GoPay, bank, dll)
2. Sistem **mendeteksi otomatis platform** dari gambar (GoPay, BCA, Mandiri, dll)
3. Jalankan **parser spesifik per platform** untuk ekstrak data terstruktur
4. Generate **caption WhatsApp** sesuai template masing-masing platform
5. User preview & bisa edit caption sebelum kirim
6. Klik "Kirim" → gambar + caption terkirim ke nomor WhatsApp tujuan

---

## Alur Lengkap

```
[User upload screenshot]
         ↓
[API: /api/analyze]
  → Kirim gambar ke Claude Vision
  → Deteksi platform (GoPay / BCA / Mandiri / dll)
  → Jalankan parser spesifik platform
  → Return: { platform, detail, caption }
         ↓
[Frontend tampilkan hasil]
  → Tampilkan field-field yang ter-ekstrak
  → Tampilkan caption yang sudah ter-generate
  → User bisa edit caption jika perlu
         ↓
[User klik "Kirim"]
         ↓
[API: /api/send]
  → Kirim gambar via whatsapp-web.js
  → Kirim caption (teks) via whatsapp-web.js
  → Tulis log
         ↓
[UI tampilkan sukses]
```

---

## Tech Stack

| Layer | Teknologi |
|---|---|
| Framework | **Next.js 14** (App Router) |
| WhatsApp | **whatsapp-web.js** |
| AI OpenRoter | **OpenRoter** (`openrouter`) |
| Styling | **Tailwind CSS** |
| State | **React hooks** |
| Polling status | **SWR** |
| Logging | `fs` → `logs/log.json` |

---

## Struktur Folder

```
/
├── app/
│   ├── page.tsx
│   ├── layout.tsx
│   └── api/
│       ├── analyze/route.ts        # POST: gambar → deteksi platform → parse → caption
│       ├── send/route.ts           # POST: gambar + caption → kirim WhatsApp
│       ├── logs/route.ts           # GET: riwayat pengiriman
│       └── bot/
│           ├── status/route.ts     # GET: status WA + QR
│           ├── start/route.ts      # POST: inisialisasi WA client
│           └── stop/route.ts       # POST: disconnect WA client
│
├── lib/
│   ├── whatsapp.ts                 # Singleton whatsapp-web.js client
│   ├── sender.ts                   # Kirim gambar + teks via WhatsApp
│   ├── logger.ts                   # Tulis & baca log JSON
│   ├── analyzer.ts                 # Orchestrator: deteksi platform + panggil parser
│   │
│   └── parsers/                    # Parser per platform — PISAHKAN per file
│       ├── index.ts                # Registry semua parser + fungsi deteksi platform
│       ├── gopay.ts                # ✅ Parser khusus GoPay (implementasi pertama)
│       └── [bank].ts               # (akan ditambah nanti: bca.ts, mandiri.ts, dll)
│
├── components/
│   ├── UploadZone.tsx              # Upload area + thumbnail preview
│   ├── ExtractedDetail.tsx         # Tampilkan field hasil ekstraksi per baris
│   ├── CaptionEditor.tsx           # Textarea caption yang bisa diedit
│   ├── SendButton.tsx              # Tombol kirim dengan loading state
│   ├── WhatsappStatus.tsx          # Status koneksi + QR code
│   └── LogTable.tsx                # Riwayat pengiriman
│
├── types/
│   └── transfer.ts                 # Type definitions bersama
│
├── .wwebjs_auth/
├── logs/
├── config.ts
├── server.ts
├── .env.local
└── CLAUDE.md
```

---

## Types (`types/transfer.ts`)

Semua type ada di sini, dipakai bersama oleh semua parser dan UI.

```ts
// Platform yang didukung
export type Platform = 'gopay' | 'bca' | 'mandiri' | 'dana' | 'ovo' | 'unknown';

// Data mentah hasil ekstraksi — field disesuaikan per platform
// Semua field optional karena tidak semua platform punya semua field
export interface TransferDetail {
  platform: Platform;
  namaPenerima: string | null;       // Nama lengkap penerima
  nomorPenerima: string | null;      // Format: "DANA 628xxx" / "BCA 1234xxx" / dll
  nominal: string | null;            // Jumlah yang dikirim (BUKAN total termasuk admin)
  pesan: string | null;              // Catatan/pesan dari pengirim
  tanggal: string | null;
  jam: string | null;
  idTransaksi: string | null;
  metodePembayaran: string | null;   // "GoPay Saldo", "BCA Virtual Account", dll
  status: string | null;             // "Selesai", "Berhasil", dll
}

// Output final dari analyzer — yang dikirim ke frontend
export interface AnalyzeResult {
  platform: Platform;
  detail: TransferDetail;
  caption: string;                   // Caption siap kirim, sudah diformat
}
```

---

## Parser Registry (`lib/parsers/index.ts`)

Orchestrator yang menentukan parser mana yang dipakai.

```ts
import { Platform, TransferDetail } from '@/types/transfer';
import { parseGoPay, detectGoPay } from './gopay';
// import { parseBCA, detectBCA } from './bca'; // tambah nanti

interface Parser {
  detect: (visionText: string) => boolean;  // Apakah gambar ini platform ini?
  parse: (visionText: string) => TransferDetail;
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

export function detectPlatform(visionText: string): Platform {
  for (const [name, parser] of Object.entries(parsers)) {
    if (parser.detect(visionText)) return name as Platform;
  }
  return 'unknown';
}
```

---

## GoPay Parser (`lib/parsers/gopay.ts`) ⭐

Ini parser pertama yang harus diimplementasikan. Khusus untuk screenshot dari aplikasi GoPay.

### Cara Deteksi GoPay

```ts
export function detectGoPay(visionText: string): boolean {
  // GoPay selalu ada teks ini di screenshot-nya
  return (
    visionText.toLowerCase().includes('gopay') ||
    visionText.toLowerCase().includes('gojek')
  );
}
```

### Field yang Diekstrak dari Screenshot GoPay

Dari analisis screenshot GoPay yang diberikan:

| Field | Lokasi di Screenshot | Contoh Nilai |
|---|---|---|
| `namaPenerima` | Baris setelah "Ditransfer ke" | `Dnid Alvxx Ferxxx Putxx` |
| `nomorPenerima` | Baris di bawah nama penerima | `DANA 6281315728281` |
| `nominal` | Baris **Jumlah** di rincian transaksi | `Rp1.000` |
| `pesan` | Teks di dalam kotak kutip `"` | `Halo apa kabar` |
| `tanggal` | Baris "Tanggal" di rincian transaksi | `17 Mei 2026` |
| `jam` | Baris "Waktu" di rincian transaksi | `15:47` |
| `idTransaksi` | Baris "ID transaksi" | `0120260517084754Go...` |
| `metodePembayaran` | Baris "Metode pembayaran" | `GoPay Saldo` |
| `status` | Baris "Status" | `Selesai` |

> ⚠️ **PENTING:** `nominal` diambil dari baris **"Jumlah"**, BUKAN dari "Total".
> Total sudah termasuk biaya admin sehingga angkanya berbeda.
> Pada contoh: Jumlah = Rp1.000, Total = Rp2.000 (karena ada biaya admin Rp1.000).

### Prompt Claude Vision untuk GoPay

```ts
export async function parseGoPay(imageBase64: string, mimeType: string): Promise<TransferDetail> {
  const response = await anthropic.messages.create({
    model: 'claude-sonnet-4-20250514',
    max_tokens: 1024,
    messages: [{
      role: 'user',
      content: [
        {
          type: 'image',
          source: { type: 'base64', media_type: mimeType, data: imageBase64 }
        },
        {
          type: 'text',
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

Jika field tidak ditemukan, isi dengan null.`
        }
      ]
    }]
  });

  const text = response.content.find(b => b.type === 'text')?.text ?? '{}';
  const parsed = JSON.parse(text);
  return { ...parsed, platform: 'gopay' } as TransferDetail;
}
```

### Caption Format GoPay

```ts
export function formatGoPay(detail: TransferDetail): string {
  const nama    = detail.namaPenerima   ?? '[nama tidak tersedia]';
  const nomor   = detail.nomorPenerima  ?? '[nomor tidak tersedia]';
  const nominal = detail.nominal        ?? '[nominal tidak tersedia]';
  const pesan   = detail.pesan          ?? '-';
  const metode  = detail.metodePembayaran ?? 'GoPay Saldo';

  return `Halo ${nama} (${nomor}), kamu baru saja dikirimkan ${nominal} dari ${metode} Anak Bangsa, dengan Pesan ${pesan}.`;
}
```

**Contoh output dari screenshot yang diberikan:**
```
Halo Dnid Alvxx Ferxxx Putxx (DANA 6281315728281), kamu baru saja dikirimkan Rp1.000 dari GoPay Saldo Anak Bangsa, dengan Pesan Halo apa kabar.
```

---

## Analyzer Orchestrator (`lib/analyzer.ts`)

```ts
import Anthropic from '@anthropic-ai/sdk';
import { detectPlatform, parsers } from './parsers/index';
import { AnalyzeResult } from '@/types/transfer';

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

export async function analyzeImage(imageBase64: string, mimeType: string): Promise<AnalyzeResult> {
  // Step 1: Deteksi platform — minta Claude baca teks dari gambar dulu
  const detectResponse = await anthropic.messages.create({
    model: 'claude-sonnet-4-20250514',
    max_tokens: 200,
    messages: [{
      role: 'user',
      content: [
        { type: 'image', source: { type: 'base64', media_type: mimeType, data: imageBase64 } },
        { type: 'text', text: 'Sebutkan semua teks penting yang kamu baca dari gambar ini. Fokus pada nama platform, bank, atau dompet digital yang terlihat.' }
      ]
    }]
  });

  const visionText = detectResponse.content.find(b => b.type === 'text')?.text ?? '';
  const platform = detectPlatform(visionText);

  // Step 2: Jalankan parser spesifik platform
  if (platform === 'unknown' || !parsers[platform]) {
    throw new Error(`Platform tidak dikenali: ${visionText.slice(0, 100)}`);
  }

  const detail = await parsers[platform].parse(imageBase64, mimeType);
  const caption = parsers[platform].formatCaption(detail);

  return { platform, detail, caption };
}
```

---

## API Routes

### `POST /api/analyze`

```ts
// Request: FormData dengan field "image" (File)
// Response: { platform, detail, caption }

// Validasi:
// - File harus ada
// - Tipe: image/jpeg | image/png | image/webp
// - Ukuran: max 5MB
// - Konversi ke base64 → panggil analyzeImage()
```

### `POST /api/send`

```ts
// Request: FormData dengan field "image" (File) dan "caption" (string)
// Response: { success: true, sentAt: string }

// Urutan kirim:
// 1. sendMessage(chatId, MessageMedia)  ← gambar dulu
// 2. delay(1000ms)
// 3. sendMessage(chatId, caption)       ← teks caption setelah gambar
```

---

## WhatsApp Client (`lib/whatsapp.ts`)

- Singleton pattern — satu instance `Client` untuk seluruh aplikasi
- Session disimpan di `.wwebjs_auth/` — tidak perlu scan QR ulang setiap restart
- State: `'disconnected' | 'qr_ready' | 'connected'`
- QR code dikembalikan sebagai base64 PNG (di-generate dengan library `qrcode`)
- Event yang di-handle: `qr`, `ready`, `disconnected`, `auth_failure`
- Di-inisialisasi saat server start di `server.ts`

---

## UI (`app/page.tsx`)

**Layout 2 kolom:**

**Kolom Kiri — Workflow utama:**
1. `<UploadZone>` — drop atau klik, tampilkan thumbnail preview
2. Tombol "Analisis" → POST `/api/analyze` → loading spinner
3. `<ExtractedDetail>` — tampilkan field hasil ekstraksi dalam card rapi
4. `<CaptionEditor>` — textarea berisi caption ter-generate, bisa diedit user
5. `<SendButton>` — disabled jika: WA belum connected, belum ada gambar, belum dianalisis

**Kolom Kanan — Status:**
1. `<WhatsappStatus>` — QR code atau badge "Terhubung ✅"
2. `<LogTable>` — 10 pengiriman terakhir

**State di page.tsx:**
```ts
const [file, setFile]             = useState<File | null>(null);
const [result, setResult]         = useState<AnalyzeResult | null>(null);
const [caption, setCaption]       = useState<string>('');
const [isAnalyzing, setAnalyzing] = useState(false);
const [isSending, setSending]     = useState(false);
```

---

## Extensibility — Menambah Parser Baru

Saat ingin menambah parser untuk bank/platform baru (misal BCA):

1. Buat file `lib/parsers/bca.ts`
2. Implementasikan 3 fungsi: `detectBCA()`, `parseBCA()`, `formatBCA()`
3. Daftarkan di `lib/parsers/index.ts`
4. Selesai — tidak perlu ubah file lain

Setiap parser **harus** mengimplementasikan:
- `detect(visionText: string): boolean`
- `parse(imageBase64: string, mimeType: string): Promise<TransferDetail>`
- `formatCaption(detail: TransferDetail): string`

---

## Custom Server (`server.ts`)

```ts
import { createServer } from 'http';
import next from 'next';
import { initClient } from './lib/whatsapp';

const app = next({ dev: process.env.NODE_ENV !== 'production' });
const handle = app.getRequestHandler();

app.prepare().then(async () => {
  await initClient();
  createServer((req, res) => handle(req, res)).listen(3000, () => {
    console.log('> Ready on http://localhost:3000');
  });
});
```

Jalankan dengan: `npx ts-node server.ts` — bukan `next dev`

---

## Environment Variables (`.env.local`)

```env
TARGET_NUMBER=6281234567890
OPENROUTER_API_KEY=sk-...-...
```

---

## Aturan Wajib

- Semua file TypeScript
- Jangan simpan gambar ke disk — proses in-memory sebagai base64
- Jangan hardcode nomor / API key di luar `config.ts` atau env
- Setiap API route harus validasi input sebelum proses
- Error di API route harus return `{ error: string }` dengan status code tepat
- Jangan jalankan lebih dari 1 instance `Client` whatsapp-web.js
- Jangan kirim jika status WhatsApp bukan `connected`

---

## .gitignore

```
.wwebjs_auth/
logs/
.env.local
node_modules/
.next/
```
