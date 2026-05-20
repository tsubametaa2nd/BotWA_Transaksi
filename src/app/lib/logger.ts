import fs from "fs";
import path from "path";
import { LogEntry } from "@/types/transfer";

const LOG_FILE = path.join(process.cwd(), "logs", "log.json");

/**
 * Pastikan folder logs ada
 */
function ensureLogDir() {
  const dir = path.dirname(LOG_FILE);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

/**
 * Tulis log pengiriman
 */
export function writeLog(entry: LogEntry) {
  ensureLogDir();

  let logs: LogEntry[] = [];
  if (fs.existsSync(LOG_FILE)) {
    const content = fs.readFileSync(LOG_FILE, "utf-8");
    try {
      logs = JSON.parse(content);
    } catch {
      logs = [];
    }
  }

  logs.unshift(entry); // Tambah di awal
  logs = logs.slice(0, 100); // Simpan max 100 log terakhir

  fs.writeFileSync(LOG_FILE, JSON.stringify(logs, null, 2));
}

/**
 * Baca log pengiriman
 */
export function readLogs(limit = 10): LogEntry[] {
  ensureLogDir();

  if (!fs.existsSync(LOG_FILE)) {
    return [];
  }

  const content = fs.readFileSync(LOG_FILE, "utf-8");
  try {
    const logs = JSON.parse(content);
    return logs.slice(0, limit);
  } catch {
    return [];
  }
}
