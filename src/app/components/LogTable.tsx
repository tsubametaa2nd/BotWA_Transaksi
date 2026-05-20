"use client";

import { useState, useMemo } from "react";
import useSWR from "swr";
import { LogEntry, Platform } from "@/types/transfer";
import { Clock, CheckCircle2, AlertTriangle, XCircle } from "lucide-react";

const fetcher = (url: string) => fetch(url).then((r) => r.json());

export default function LogTable() {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "success" | "partial" | "failed">("all");
  const [platformFilter, setPlatformFilter] = useState<string>("all");

  const { data, error } = useSWR("/api/logs", fetcher, {
    refreshInterval: 5000, // Refresh every 5 seconds
  });

  const logs: LogEntry[] = data?.logs || [];

  // Platform visual styles helper
  const getPlatformBadge = (platform: Platform) => {
    const badges: Record<Platform, { label: string; style: string }> = {
      bca: {
        label: "BCA",
        style: "bg-blue-500/10 text-blue-400 border border-blue-500/25",
      },
      gopay: {
        label: "GoPay",
        style: "bg-emerald-500/10 text-emerald-400 border border-emerald-500/25",
      },
      dana: {
        label: "DANA",
        style: "bg-sky-500/10 text-sky-400 border border-sky-500/25",
      },
      ovo: {
        label: "OVO",
        style: "bg-purple-500/10 text-purple-400 border border-purple-500/25",
      },
      mandiri: {
        label: "Mandiri",
        style: "bg-yellow-500/10 text-yellow-500 border border-yellow-500/25",
      },
      unknown: {
        label: "Lainnya",
        style: "bg-slate-800 text-slate-400 border border-slate-700/50",
      },
    };
    return badges[platform || "unknown"];
  };

  // Filter logs using useMemo for high performance
  const filteredLogs = useMemo(() => {
    return logs.filter((log) => {
      const matchesSearch =
        (log.namaPenerima && log.namaPenerima.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (log.nominal && log.nominal.includes(searchTerm)) ||
        (log.targetNumbers && log.targetNumbers.some((num) => num.includes(searchTerm)));

      const matchesStatus = statusFilter === "all" || log.status === statusFilter;
      const matchesPlatform = platformFilter === "all" || log.platform === platformFilter;

      return matchesSearch && matchesStatus && matchesPlatform;
    });
  }, [logs, searchTerm, statusFilter, platformFilter]);

  if (error) {
    return (
      <div className="bg-rose-500/10 border border-rose-500/20 rounded-2xl p-4 text-center animate-fadeIn">
        <p className="text-xs font-semibold text-rose-400">Gagal memuat riwayat pengiriman</p>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between pb-2 border-b border-slate-800/60">
          <h3 className="text-sm font-semibold text-slate-200 uppercase tracking-widest">
            Riwayat Pengiriman
          </h3>
        </div>
        <div className="glass-card rounded-2xl p-8 text-center flex items-center justify-center space-x-3">
          <div className="w-4 h-4 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
          <span className="text-xs text-slate-400 font-medium">Memuat riwayat...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Section Header */}
      <div className="flex items-center justify-between pb-2 border-b border-slate-800/60">
        <h3 className="text-sm font-semibold text-slate-200 uppercase tracking-widest">
          Riwayat Pengiriman
        </h3>
        <span className="text-[10px] text-slate-500 font-medium font-mono">
          Total: {filteredLogs.length} Entri
        </span>
      </div>

      {/* Search & Filter Panel (Mature & Interesting Idea!) */}
      {logs.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 p-2 bg-slate-950/40 border border-slate-900 rounded-xl">
          {/* Search Input */}
          <div className="relative">
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Cari nama, nominal, no..."
              className="w-full px-3 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-[11px] text-slate-200 placeholder-slate-600 focus:outline-none focus:border-emerald-500/50 transition-colors"
            />
          </div>

          {/* Platform filter */}
          <select
            value={platformFilter}
            onChange={(e) => setPlatformFilter(e.target.value)}
            className="w-full px-2 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-[11px] text-slate-400 focus:outline-none focus:border-emerald-500/50 transition-colors"
          >
            <option value="all">Semua Platform</option>
            <option value="bca">BCA</option>
            <option value="gopay">GoPay</option>
            <option value="dana">DANA</option>
            <option value="ovo">OVO</option>
            <option value="mandiri">Mandiri</option>
          </select>

          {/* Status filter */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as any)}
            className="w-full px-2 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-[11px] text-slate-400 focus:outline-none focus:border-emerald-500/50 transition-colors"
          >
            <option value="all">Semua Status</option>
            <option value="success">Berhasil</option>
            <option value="partial">Sebagian</option>
            <option value="failed">Gagal</option>
          </select>
        </div>
      )}

      {/* Main Content Area */}
      {logs.length === 0 ? (
        <div className="glass-card rounded-2xl p-8 border border-dashed border-slate-800 text-center flex flex-col items-center justify-center space-y-2">
          <div className="p-3 bg-slate-900/60 border border-slate-800 rounded-full text-slate-500">
            <Clock className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-400">Belum ada Riwayat</p>
            <p className="text-[10px] text-slate-500 mt-0.5">Semua laporan transaksi WhatsApp Anda akan terekam di sini.</p>
          </div>
        </div>
      ) : filteredLogs.length === 0 ? (
        <div className="glass-card rounded-2xl p-6 text-center text-xs text-slate-500">
          Tidak ada riwayat yang cocok dengan filter pencarian.
        </div>
      ) : (
        <>
          {/* 💻 Desktop View: Table Grid */}
          <div className="hidden md:block glass-card border border-slate-800/80 rounded-2xl overflow-hidden shadow-lg">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-800/40">
                <thead className="bg-slate-900/30">
                  <tr>
                    <th className="px-4 py-3 text-left text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                      Waktu
                    </th>
                    <th className="px-4 py-3 text-left text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                      Platform
                    </th>
                    <th className="px-4 py-3 text-left text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                      Penerima
                    </th>
                    <th className="px-4 py-3 text-left text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                      Nominal
                    </th>
                    <th className="px-4 py-3 text-left text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                      Status
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/20 bg-slate-950/10">
                  {filteredLogs.map((log, idx) => {
                    const badge = getPlatformBadge(log.platform);

                    return (
                      <tr key={idx} className="hover:bg-slate-900/30 transition-colors">
                        <td className="px-4 py-3 text-xs text-slate-400 font-mono whitespace-nowrap">
                          {new Date(log.timestamp).toLocaleString("id-ID", {
                            day: "2-digit",
                            month: "short",
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${badge.style}`}>
                            {badge.label}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-xs text-slate-200 font-medium truncate max-w-[120px]" title={log.namaPenerima || "-"}>
                          {log.namaPenerima || "-"}
                        </td>
                        <td className="px-4 py-3 text-xs text-emerald-400 font-mono font-bold whitespace-nowrap">
                          {log.nominal || "-"}
                        </td>
                        <td className="px-4 py-3 text-xs whitespace-nowrap">
                          {log.status === "success" ? (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 text-[9px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-full">
                              <CheckCircle2 className="w-3 h-3" />
                              <span>Berhasil ({log.successCount || 0})</span>
                            </span>
                          ) : log.status === "partial" ? (
                            <span
                              className="inline-flex items-center gap-1 px-2 py-0.5 text-[9px] font-bold bg-amber-500/10 text-amber-400 border border-amber-500/20 rounded-full cursor-help"
                              title={log.error}
                            >
                              <AlertTriangle className="w-3 h-3" />
                              <span>Sebagian ({log.successCount}/{log.targetNumbers?.length || 0})</span>
                            </span>
                          ) : (
                            <span
                              className="inline-flex items-center gap-1 px-2 py-0.5 text-[9px] font-bold bg-rose-500/10 text-rose-400 border border-rose-500/20 rounded-full cursor-help"
                              title={log.error}
                            >
                              <XCircle className="w-3 h-3" />
                              <span>Gagal</span>
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* 📱 Mobile View: Card Timeline List (Mature & Interesting Idea!) */}
          <div className="block md:hidden space-y-2.5">
            {filteredLogs.map((log, idx) => {
              const badge = getPlatformBadge(log.platform);
              const isSuccess = log.status === "success";
              const isPartial = log.status === "partial";

              return (
                <div
                  key={idx}
                  className={`glass-card p-4 rounded-xl border bg-slate-900/15 ${
                    isSuccess
                      ? "border-emerald-500/10 hover:border-emerald-500/20"
                      : isPartial
                      ? "border-amber-500/10 hover:border-amber-500/20"
                      : "border-rose-500/10 hover:border-rose-500/20"
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[10px] text-slate-500 font-mono">
                      {new Date(log.timestamp).toLocaleString("id-ID", {
                        day: "2-digit",
                        month: "short",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </span>
                    
                    {/* Compact Status Pill */}
                    <div>
                      {isSuccess ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 text-[8px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-full">
                          <CheckCircle2 className="w-2.5 h-2.5" />
                          <span>Berhasil</span>
                        </span>
                      ) : isPartial ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 text-[8px] font-bold bg-amber-500/10 text-amber-400 border border-amber-500/20 rounded-full">
                          <AlertTriangle className="w-2.5 h-2.5" />
                          <span>Sebagian</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 text-[8px] font-bold bg-rose-500/10 text-rose-400 border border-rose-500/20 rounded-full">
                          <XCircle className="w-2.5 h-2.5" />
                          <span>Gagal</span>
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-y-1.5 pt-2 border-t border-slate-800/40 text-xs">
                    <div>
                      <span className="text-[10px] text-slate-500 block">Platform</span>
                      <span className={`inline-block px-1.5 py-0.5 rounded text-[9px] font-bold uppercase mt-0.5 ${badge.style}`}>
                        {badge.label}
                      </span>
                    </div>

                    <div>
                      <span className="text-[10px] text-slate-500 block">Penerima</span>
                      <span className="font-semibold text-slate-200 truncate block mt-0.5">
                        {log.namaPenerima || "-"}
                      </span>
                    </div>

                    <div>
                      <span className="text-[10px] text-slate-500 block">Nominal</span>
                      <span className="font-bold text-emerald-400 font-mono mt-0.5 block">
                        {log.nominal || "-"}
                      </span>
                    </div>

                    <div>
                      <span className="text-[10px] text-slate-500 block">Detail Target</span>
                      <span className="text-[10px] font-mono text-slate-400 mt-0.5 block truncate">
                        {log.targetNumbers ? `${log.targetNumbers.length} nomor` : "-"}
                      </span>
                    </div>
                  </div>

                  {log.error && (
                    <div className="mt-2.5 bg-slate-950/40 p-2 rounded-lg border border-slate-900">
                      <p className="text-[9px] font-medium text-slate-500 truncate">
                        <span className="text-rose-400">Error:</span> {log.error}
                      </p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
