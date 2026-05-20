"use client";

import { useState } from "react";
import useSWR from "swr";
import { WhatsAppSession } from "@/types/whatsapp";
import { Smartphone, Trash2, AlertTriangle } from "lucide-react";

const fetcher = (url: string) => fetch(url).then((r) => r.json());

interface SessionManagerProps {
  onSelectSession: (phoneNumber: string) => void;
  selectedSession: string | null;
}

export default function SessionManager({
  onSelectSession,
  selectedSession,
}: SessionManagerProps) {
  const [newPhone, setNewPhone] = useState("");
  const [isCreating, setIsCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const {
    data,
    error: fetchError,
    mutate,
  } = useSWR("/api/sessions", fetcher, {
    refreshInterval: 3000, // Poll every 3 seconds
  });

  const sessions: WhatsAppSession[] = data?.sessions || [];

  const handleCreateSession = async () => {
    const trimmedPhone = newPhone.trim();
    if (!trimmedPhone) {
      setError("Nomor tidak boleh kosong");
      return;
    }

    if (!trimmedPhone.match(/^628\d{8,12}$/)) {
      setError("Format salah. Gunakan format 628xxx (tanpa +, spasi, atau strip)");
      return;
    }

    setIsCreating(true);
    setError(null);

    try {
      const response = await fetch("/api/sessions/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phoneNumber: trimmedPhone }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Gagal membuat sesi baru");
      }

      setNewPhone("");
      mutate(); // Refresh the list
    } catch (err) {
      const error = err as Error;
      setError(error.message);
    } finally {
      setIsCreating(false);
    }
  };

  const handleDisconnect = async (sessionId: string) => {
    if (!confirm("Apakah Anda yakin ingin menghapus sesi WhatsApp ini?")) {
      return;
    }
    
    try {
      const response = await fetch("/api/sessions/disconnect", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId }),
      });

      if (!response.ok) {
        throw new Error("Gagal menghapus sesi");
      }

      mutate(); // Refresh list
    } catch (err) {
      const error = err as Error;
      console.error("Error disconnecting:", error);
      alert("Gagal memutuskan koneksi sesi");
    }
  };

  return (
    <div className="space-y-6">
      {/* Section Title */}
      <div className="flex items-center space-x-2 pb-2 border-b border-slate-800/60">
        <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></div>
        <h3 className="text-sm font-semibold text-slate-200 uppercase tracking-widest">
          WhatsApp Sessions
        </h3>
      </div>

      {/* Add New Session Card */}
      <div className="glass-card rounded-2xl p-4 bg-slate-900/10 border border-slate-800/80">
        <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
          Tambah Sesi Baru
        </label>
        <div className="flex space-x-2">
          <div className="relative flex-1">
            <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500 font-mono text-sm">
              +
            </span>
            <input
              type="text"
              value={newPhone}
              onChange={(e) => {
                setNewPhone(e.target.value);
                if (error) setError(null);
              }}
              onKeyDown={(e) => e.key === "Enter" && handleCreateSession()}
              placeholder="628123456789"
              className="w-full pl-7 pr-3 py-2 bg-slate-950/40 border border-slate-800 hover:border-slate-700 focus:border-emerald-500/50 rounded-xl focus:outline-none text-sm text-slate-100 font-mono placeholder-slate-600 transition-all"
            />
          </div>
          <button
            onClick={handleCreateSession}
            disabled={isCreating}
            className="px-4 py-2 bg-emerald-500 hover:bg-emerald-600 disabled:bg-slate-800 disabled:text-slate-600 hover:scale-[1.02] active:scale-[0.98] text-slate-950 font-bold text-xs rounded-xl transition-all shadow-md flex items-center justify-center cursor-pointer"
          >
            {isCreating ? (
              <div className="w-3.5 h-3.5 border-2 border-slate-950 border-t-transparent rounded-full animate-spin"></div>
            ) : (
              "Tambah"
            )}
          </button>
        </div>
        {error && (
          <div className="text-[10px] text-rose-400 mt-2 font-medium bg-rose-500/10 border border-rose-500/20 px-2.5 py-1 rounded-lg flex items-center gap-1.5">
            <AlertTriangle className="w-3.5 h-3.5" />
            <span>{error}</span>
          </div>
        )}
        <p className="text-[9px] text-slate-500 mt-2 leading-relaxed">
          Masukkan nomor dengan kode negara (contoh: <span className="font-mono text-slate-400">628xxx</span>), tanpa tanda <kbd className="text-slate-400 font-mono">+</kbd>, spasi, atau strip.
        </p>
      </div>

      {/* SWR Fetching Error */}
      {fetchError && (
        <div className="bg-rose-500/10 border border-rose-500/20 rounded-2xl p-4 text-center">
          <p className="text-xs font-semibold text-rose-400">Gagal Memuat Daftar Sesi</p>
        </div>
      )}

      {/* Sessions Grid */}
      {sessions.length === 0 ? (
        <div className="glass-card rounded-2xl p-6 bg-slate-900/10 border border-dashed border-slate-800 text-center flex flex-col items-center justify-center space-y-2">
          <div className="p-3 bg-slate-900/60 border border-slate-800 rounded-full text-slate-500">
            <Smartphone className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-400">Belum ada Sesi WhatsApp</p>
            <p className="text-[10px] text-slate-500 mt-0.5">Tambah nomor di atas untuk mulai menghubungkan bot.</p>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {sessions.map((session) => {
            const isConnected = session.state === "connected";
            const isQrReady = session.state === "qr_ready";
            const isSelected = selectedSession === session.phoneNumber;

            return (
              <div
                key={session.sessionId}
                className={`glass-card rounded-2xl border transition-all duration-300 relative overflow-hidden ${
                  isSelected
                    ? "border-emerald-500/50 bg-slate-900/40 shadow-[0_0_20px_rgba(16,185,129,0.06)]"
                    : isConnected
                    ? "border-slate-800 bg-slate-900/20 hover:border-slate-700"
                    : "border-slate-800 bg-slate-950/10 hover:border-slate-700"
                }`}
              >
                {/* Active selection glow accent */}
                {isSelected && (
                  <div className="absolute top-0 left-0 w-full h-[3px] bg-gradient-to-r from-emerald-500 to-teal-500"></div>
                )}

                <div className="p-4 space-y-4">
                  {/* Card Header Info */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="relative">
                        {/* Session status avatar logo */}
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${
                          isConnected 
                            ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20" 
                            : isQrReady 
                            ? "bg-amber-500/10 text-amber-400 border border-amber-500/20 animate-pulse" 
                            : "bg-slate-800 text-slate-400"
                        }`}>
                          WA
                        </div>
                        {/* Status glowing mini pill */}
                        <span className={`absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border border-slate-950 ${
                          isConnected 
                            ? "bg-emerald-500 animate-status-pulse" 
                            : isQrReady 
                            ? "bg-amber-500 animate-pulse" 
                            : "bg-rose-500"
                        }`}></span>
                      </div>
                      
                      <div>
                        <p className="text-xs font-bold text-slate-100 font-mono">
                          {session.phoneNumber}
                        </p>
                        <div className="flex items-center space-x-1.5 mt-0.5">
                          <span className={`text-[9px] font-semibold uppercase tracking-wider ${
                            isConnected 
                              ? "text-emerald-400" 
                              : isQrReady 
                              ? "text-amber-400 animate-pulse" 
                              : "text-slate-500"
                          }`}>
                            {isConnected ? "Terhubung" : isQrReady ? "Pindai QR" : "Terputus"}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Quick Action buttons */}
                    <div className="flex items-center space-x-2">
                      {isConnected && (
                        <button
                          onClick={() => onSelectSession(session.phoneNumber)}
                          className={`px-3 py-1.5 text-[10px] font-extrabold rounded-lg tracking-wider uppercase transition-all duration-300 cursor-pointer ${
                            isSelected
                              ? "bg-emerald-500 text-slate-950 font-black shadow-sm"
                              : "bg-slate-800 text-slate-300 hover:bg-slate-700 hover:text-emerald-400"
                          }`}
                        >
                          {isSelected ? "Terpilih" : "Pilih"}
                        </button>
                      )}
                      
                      <button
                        onClick={() => handleDisconnect(session.sessionId)}
                        className="p-1.5 text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 border border-transparent hover:border-rose-500/20 rounded-lg transition-all cursor-pointer"
                        title="Hapus Koneksi"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  {/* QR Code Scan Section (Mature & Interesting Idea!) */}
                  {isQrReady && session.qrCode && (
                    <div className="bg-slate-950/60 rounded-xl p-4 border border-slate-900 flex flex-col items-center justify-center space-y-3 relative overflow-hidden group">
                      
                      {/* Scanning visual laser line effect */}
                      <div className="absolute left-0 w-full h-[2px] bg-emerald-500 shadow-[0_0_10px_#10b981] z-20 animate-laser pointer-events-none"></div>

                      <div className="text-center">
                        <p className="text-[10px] font-semibold text-amber-400 uppercase tracking-widest flex items-center justify-center space-x-1.5">
                          <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse"></span>
                          <span>Buka WA & Scan Kode</span>
                        </p>
                      </div>

                      {/* QR Image wrapper with overlay grid */}
                      <div className="p-3 bg-white rounded-lg relative overflow-hidden shadow-inner">
                        <img
                          src={session.qrCode}
                          alt="WhatsApp Login QR Code"
                          className="w-40 h-40 object-contain relative z-10 transition-transform duration-300 group-hover:scale-102"
                        />
                      </div>
                    </div>
                  )}

                  {/* Sesi Error Message */}
                  {session.error && (
                    <div className="text-[10px] text-rose-400 bg-rose-500/10 border border-rose-500/20 px-2.5 py-1.5 rounded-xl font-medium flex items-center gap-1.5">
                      <AlertTriangle className="w-3.5 h-3.5 flex-shrink-0" />
                      <span>{session.error}</span>
                    </div>
                  )}

                  {/* Connection details (e.g. connected since) */}
                  {session.lastActive && isConnected && (
                    <div className="flex items-center justify-between text-[9px] text-slate-500 pt-1.5 border-t border-slate-800/30">
                      <span>Terakhir Aktif:</span>
                      <span className="font-mono font-medium">
                        {new Date(session.lastActive).toLocaleString("id-ID", {
                          day: "2-digit",
                          month: "short",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
