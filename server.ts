import { createServer } from "http";
import next from "next";
import { initClient } from "./src/app/lib/whatsapp";

const dev = process.env.NODE_ENV !== "production";
const app = next({ dev });
const handle = app.getRequestHandler();

const PORT = process.env.PORT || 3000;

app.prepare().then(async () => {
  console.log("Initializing WhatsApp client...");

  try {
    await initClient();
    console.log("WhatsApp client initialized successfully");
  } catch (error) {
    console.error("Failed to initialize WhatsApp client:", error);
    console.log("Server will continue, but WhatsApp features may not work");
  }

  createServer((req, res) => {
    handle(req, res);
  }).listen(PORT, () => {
    console.log(`> Ready on http://localhost:${PORT}`);
  });
});
