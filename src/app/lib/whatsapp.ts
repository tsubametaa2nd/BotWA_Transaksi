import { Client, LocalAuth, Message } from "whatsapp-web.js";
import QRCode from "qrcode";

type WhatsAppState = "disconnected" | "qr_ready" | "connected";

interface WhatsAppStatus {
  state: WhatsAppState;
  qrCode?: string; // base64 PNG
  error?: string;
}

let client: Client | null = null;
let currentState: WhatsAppState = "disconnected";
let currentQR: string | undefined;
let currentError: string | undefined;

/**
 * Inisialisasi WhatsApp client (singleton)
 */
export async function initClient(): Promise<void> {
  if (client) {
    console.log("WhatsApp client already initialized");
    return;
  }

  console.log("Initializing WhatsApp client...");

  client = new Client({
    authStrategy: new LocalAuth({
      dataPath: ".wwebjs_auth",
    }),
    puppeteer: {
      headless: true,
      args: ["--no-sandbox", "--disable-setuid-sandbox"],
    },
  });

  // Event: QR code diterima
  client.on("qr", async (qr) => {
    console.log("QR code received");
    currentState = "qr_ready";
    try {
      currentQR = await QRCode.toDataURL(qr);
    } catch (err) {
      console.error("Failed to generate QR code:", err);
      currentQR = undefined;
    }
  });

  // Event: Client siap
  client.on("ready", () => {
    console.log("WhatsApp client is ready!");
    currentState = "connected";
    currentQR = undefined;
    currentError = undefined;
  });

  // Event: Disconnected
  client.on("disconnected", (reason) => {
    console.log("WhatsApp client disconnected:", reason);
    currentState = "disconnected";
    currentQR = undefined;
    currentError = `Disconnected: ${reason}`;
  });

  // Event: Auth failure
  client.on("auth_failure", (msg) => {
    console.error("WhatsApp auth failure:", msg);
    currentState = "disconnected";
    currentError = `Auth failure: ${msg}`;
  });

  await client.initialize();
}

/**
 * Get status WhatsApp client
 */
export function getStatus(): WhatsAppStatus {
  return {
    state: currentState,
    qrCode: currentQR,
    error: currentError,
  };
}

/**
 * Get WhatsApp client instance
 */
export function getClient(): Client | null {
  return client;
}

/**
 * Disconnect WhatsApp client
 */
export async function disconnectClient(): Promise<void> {
  if (client) {
    await client.destroy();
    client = null;
    currentState = "disconnected";
    currentQR = undefined;
    currentError = undefined;
  }
}
