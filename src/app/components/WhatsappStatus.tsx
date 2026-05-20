"use client";

import useSWR from "swr";

const fetcher = (url: string) => fetch(url).then((r) => r.json());

export default function WhatsappStatus() {
  const { data, error } = useSWR("/api/bot/status", fetcher, {
    refreshInterval: 3000, // Poll every 3 seconds
  });

  if (error) {
    return (
      <div className="bg-rose-500/10 border border-rose-500/20 rounded-2xl p-4 text-center animate-fadeIn">
        <div className="flex items-center justify-center space-x-2 text-rose-400">
          <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse"></span>
          <span className="text-xs font-semibold">Gagal Memantau Status Server: {error.message}</span>
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="glass-card rounded-2xl p-4 bg-slate-900/10 border border-slate-800/80 flex items-center justify-center space-x-2 animate-pulse">
        <div className="w-1.5 h-1.5 rounded-full bg-slate-500"></div>
        <span className="text-[11px] text-slate-500 font-semibold tracking-wider uppercase">Menghubungi Server Bot...</span>
      </div>
    );
  }

  const { state, qrCode, error: statusError } = data;

  return (
    <div className="animate-fadeIn">
      {state === "connected" && (
        <div className="glass-card bg-emerald-500/5 border border-emerald-500/20 rounded-2xl px-4 py-3 shadow-md shadow-emerald-950/20 flex items-center justify-between">
          <div className="flex items-center space-x-2.5">
            <span className="relative flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
            </span>
            <span className="text-xs font-bold text-emerald-400 uppercase tracking-widest">
              Server WhatsApp Terhubung
            </span>
          </div>
          <span className="text-[10px] bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 px-2.5 py-0.5 rounded-full font-bold uppercase">
            Active
          </span>
        </div>
      )}

      {state === "qr_ready" && qrCode && (
        <div className="glass-card bg-amber-500/5 border border-amber-500/20 rounded-2xl p-5 flex flex-col md:flex-row items-center justify-between gap-4 shadow-xl">
          <div className="space-y-2 text-center md:text-left">
            <p className="text-xs font-bold text-amber-400 uppercase tracking-widest flex items-center justify-center md:justify-start space-x-2">
              <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse"></span>
              <span>Hubungkan Akun Utama</span>
            </p>
            <p className="text-[11px] text-slate-400 max-w-sm leading-relaxed">
              Bot WhatsApp server belum login. Silakan buka WhatsApp di handphone Anda, masuk ke menu perangkat tertaut, lalu pindai kode QR di samping untuk menghubungkan server.
            </p>
          </div>
          
          {/* Laser scanning QR box */}
          <div className="p-3 bg-white rounded-xl relative overflow-hidden shadow-inner flex-shrink-0 group">
            <div className="absolute left-0 w-full h-[2px] bg-emerald-500 shadow-[0_0_10px_#10b981] z-20 animate-laser pointer-events-none"></div>
            <img 
              src={qrCode} 
              alt="Server Login QR Code" 
              className="w-36 h-36 object-contain relative z-10" 
            />
          </div>
        </div>
      )}

      {state === "disconnected" && (
        <div className="glass-card bg-rose-500/5 border border-rose-500/20 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="flex items-center space-x-2.5">
            <span className="relative flex h-2 w-2">
              <span className="relative inline-flex rounded-full h-2 w-2 bg-rose-500"></span>
            </span>
            <div>
              <span className="text-xs font-bold text-rose-400 uppercase tracking-widest block">
                Server WhatsApp Terputus
              </span>
              {statusError && (
                <p className="text-[10px] text-rose-400/80 font-medium mt-0.5 leading-relaxed font-mono">
                  Detail: {statusError}
                </p>
              )}
            </div>
          </div>
          <span className="self-start sm:self-auto text-[9px] bg-rose-500/10 border border-rose-500/30 text-rose-400 px-2.5 py-0.5 rounded-full font-bold uppercase tracking-wider">
            Disconnected
          </span>
        </div>
      )}
    </div>
  );
}
