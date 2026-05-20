export const config = {
  openRouterApiKey: process.env.OPENROUTER_API_KEY || "",
  // Model vision gratis via OpenRouter - pilih salah satu:
  // Option 1 (Recommended): NVIDIA Nemotron - optimized untuk OCR & document understanding
  openRouterModel: "nvidia/nemotron-nano-12b-v2-vl:free",
  // Option 2 (Alternative): Google Gemma 4 - model lebih besar, context lebih panjang
  // openRouterModel: "google/gemma-4-31b-it:free",
} as const;
