import { Client, LocalAuth } from "whatsapp-web.js";
import QRCode from "qrcode";
import { WhatsAppSession } from "@/types/whatsapp";

// Map sessionId -> Client instance
const clients = new Map<string, Client>();

// Map sessionId -> Session info
const sessions = new Map<string, WhatsAppSession>();

/**
 * Generate session ID dari nomor telepon
 */
function generateSessionId(phoneNumber: string): string {
  return `wa-${phoneNumber}`;
}

/**
 * Buat session baru untuk nomor tertentu
 */
export async function createSession(
  phoneNumber: string,
): Promise<WhatsAppSession> {
  const sessionId = generateSessionId(phoneNumber);

  // Cek apakah session sudah ada
  if (clients.has(sessionId)) {
    const existingSession = sessions.get(sessionId);
    if (existingSession) {
      return existingSession;
    }
  }

  console.log(`Creating new WhatsApp session for ${phoneNumber}...`);

  // Buat session info
  const session: WhatsAppSession = {
    sessionId,
    phoneNumber,
    state: "disconnected",
  };
  sessions.set(sessionId, session);

  // Buat client baru
  const client = new Client({
    authStrategy: new LocalAuth({
      clientId: sessionId,
      dataPath: ".wwebjs_auth",
    }),
    puppeteer: {
      headless: true,
      args: ["--no-sandbox", "--disable-setuid-sandbox"],
    },
  });

  // Event: QR code
  client.on("qr", async (qr) => {
    console.log(`QR code received for ${phoneNumber}`);
    const session = sessions.get(sessionId);
    if (session) {
      session.state = "qr_ready";
      try {
        session.qrCode = await QRCode.toDataURL(qr);
      } catch (err) {
        console.error("Failed to generate QR code:", err);
      }
      sessions.set(sessionId, session);
    }
  });

  // Event: Ready
  client.on("ready", () => {
    console.log(`WhatsApp client ready for ${phoneNumber}`);
    const session = sessions.get(sessionId);
    if (session) {
      session.state = "connected";
      session.qrCode = undefined;
      session.error = undefined;
      session.connectedAt = new Date().toISOString();
      session.lastActive = new Date().toISOString();
      sessions.set(sessionId, session);
    }
  });

  // Event: Disconnected
  client.on("disconnected", (reason) => {
    console.log(`WhatsApp disconnected for ${phoneNumber}:`, reason);
    const session = sessions.get(sessionId);
    if (session) {
      session.state = "disconnected";
      session.qrCode = undefined;
      session.error = `Disconnected: ${reason}`;
      sessions.set(sessionId, session);
    }
  });

  // Event: Auth failure
  client.on("auth_failure", (msg) => {
    console.error(`Auth failure for ${phoneNumber}:`, msg);
    const session = sessions.get(sessionId);
    if (session) {
      session.state = "disconnected";
      session.error = `Auth failure: ${msg}`;
      sessions.set(sessionId, session);
    }
  });

  clients.set(sessionId, client);
  await client.initialize();

  return session;
}

/**
 * Get semua sessions
 */
export function getAllSessions(): WhatsAppSession[] {
  return Array.from(sessions.values());
}

/**
 * Get session by ID
 */
export function getSession(sessionId: string): WhatsAppSession | undefined {
  return sessions.get(sessionId);
}

/**
 * Get session by phone number
 */
export function getSessionByPhone(
  phoneNumber: string,
): WhatsAppSession | undefined {
  const sessionId = generateSessionId(phoneNumber);
  return sessions.get(sessionId);
}

/**
 * Get client by session ID
 */
export function getClient(sessionId: string): Client | undefined {
  return clients.get(sessionId);
}

/**
 * Get client by phone number
 */
export function getClientByPhone(phoneNumber: string): Client | undefined {
  const sessionId = generateSessionId(phoneNumber);
  return clients.get(sessionId);
}

/**
 * Disconnect session
 */
export async function disconnectSession(sessionId: string): Promise<void> {
  const client = clients.get(sessionId);
  if (client) {
    await client.destroy();
    clients.delete(sessionId);
  }
  sessions.delete(sessionId);
}

/**
 * Disconnect by phone number
 */
export async function disconnectByPhone(phoneNumber: string): Promise<void> {
  const sessionId = generateSessionId(phoneNumber);
  await disconnectSession(sessionId);
}

/**
 * Update last active timestamp
 */
export function updateLastActive(sessionId: string): void {
  const session = sessions.get(sessionId);
  if (session) {
    session.lastActive = new Date().toISOString();
    sessions.set(sessionId, session);
  }
}
