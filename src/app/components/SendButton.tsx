"use client";

import { Send } from "lucide-react";

interface SendButtonProps {
  disabled: boolean;
  loading: boolean;
  onClick: () => void;
}

export default function SendButton({
  disabled,
  loading,
  onClick,
}: SendButtonProps) {
  return (
    <button
      onClick={onClick}
      disabled={disabled || loading}
      className={`w-full relative overflow-hidden font-bold py-3.5 px-6 rounded-2xl transition-all duration-300 flex items-center justify-center space-x-2 group cursor-pointer ${
        disabled || loading
          ? "bg-slate-800 border border-slate-700/50 text-slate-500 cursor-not-allowed"
          : "bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-slate-950 hover:scale-[1.01] active:scale-[0.98] shadow-lg shadow-emerald-500/10 hover:shadow-emerald-500/25 border border-emerald-400/20"
      }`}
    >
      {/* Visual background ripple effect on hover */}
      {!disabled && !loading && (
        <span className="absolute inset-0 w-full h-full bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:animate-[shimmer_1.5s_infinite] pointer-events-none"></span>
      )}

      {loading ? (
        <>
          {/* Futuristic glowing spin animation */}
          <div className="relative w-5 h-5 flex-shrink-0">
            <div className="absolute inset-0 rounded-full border-2 border-slate-950/20"></div>
            <div className="absolute inset-0 rounded-full border-2 border-slate-950 border-t-transparent animate-spin"></div>
          </div>
          <span className="tracking-wide uppercase text-xs font-extrabold text-slate-950">
            Mengirim Notifikasi...
          </span>
        </>
      ) : (
        <>
          {/* Animated paper plane SVG replaced with Lucide Send */}
          <Send
            className={`h-4.5 w-4.5 transition-transform duration-300 ${
              disabled
                ? "text-slate-500"
                : "text-slate-950 group-hover:translate-x-1 group-hover:-translate-y-0.5"
            }`}
          />
          <span className={`tracking-wider uppercase text-xs font-extrabold ${disabled ? 'text-slate-500' : 'text-slate-950'}`}>
            Kirim ke WhatsApp
          </span>
        </>
      )}
    </button>
  );
}
