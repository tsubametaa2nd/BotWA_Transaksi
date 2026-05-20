export interface WhatsAppSession {
  sessionId: string; // Unique ID untuk session (misal: "wa-628123456789")
  phoneNumber: string; // Nomor WA yang terhubung (628xxx)
  state: "disconnected" | "qr_ready" | "connected";
  qrCode?: string; // QR code base64
  error?: string;
  connectedAt?: string; // Timestamp koneksi
  lastActive?: string; // Last activity
}

export interface SessionListResponse {
  sessions: WhatsAppSession[];
}

export interface CreateSessionRequest {
  phoneNumber: string; // Nomor yang mau diconnect
}

export interface CreateSessionResponse {
  sessionId: string;
  phoneNumber: string;
  qrCode?: string;
}
