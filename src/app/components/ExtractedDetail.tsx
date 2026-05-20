"use client";

import { useState } from "react";
import { TransferDetail, Platform } from "@/types/transfer";
import { Pencil, Copy, Lightbulb, Check } from "lucide-react";

interface ExtractedDetailProps {
  detail: TransferDetail;
  onChange?: (detail: TransferDetail) => void;
}

export default function ExtractedDetail({ detail, onChange }: ExtractedDetailProps) {
  const [editingField, setEditingField] = useState<string | null>(null);
  const [tempValue, setTempValue] = useState<string>("");

  // Platform styling config
  const platformConfig: Record<
    Platform,
    { name: string; color: string; bg: string; border: string; logoText: string }
  > = {
    bca: {
      name: "Bank BCA",
      color: "text-blue-400",
      bg: "bg-blue-500/10",
      border: "border-blue-500/30",
      logoText: "BCA",
    },
    gopay: {
      name: "GoPay",
      color: "text-emerald-400",
      bg: "bg-emerald-500/10",
      border: "border-emerald-500/30",
      logoText: "gopay",
    },
    dana: {
      name: "DANA",
      color: "text-sky-400",
      bg: "bg-sky-500/10",
      border: "border-sky-500/30",
      logoText: "DANA",
    },
    ovo: {
      name: "OVO",
      color: "text-purple-400",
      bg: "bg-purple-500/10",
      border: "border-purple-500/30",
      logoText: "OVO",
    },
    mandiri: {
      name: "Bank Mandiri",
      color: "text-yellow-500",
      bg: "bg-yellow-500/10",
      border: "border-yellow-500/30",
      logoText: "mandiri",
    },
    unknown: {
      name: "Unknown Platform",
      color: "text-slate-400",
      bg: "bg-slate-500/10",
      border: "border-slate-500/30",
      logoText: "???",
    },
  };

  const currentPlatform = platformConfig[detail.platform || "unknown"];

  const handleEditStart = (field: keyof TransferDetail, value: string | null) => {
    if (!onChange) return; // Only editable if parent allows it
    setEditingField(field);
    setTempValue(value || "");
  };

  const handleEditSave = (field: keyof TransferDetail) => {
    if (!onChange) return;
    const updatedDetail = { ...detail, [field]: tempValue.trim() || null };
    onChange(updatedDetail);
    setEditingField(null);
  };

  const handleCopy = (text: string | null, label: string) => {
    if (!text) return;
    navigator.clipboard.writeText(text);
    alert(`✅ ${label} berhasil disalin ke clipboard!`);
  };

  // List of fields to display under categories
  const coreFields: { key: keyof TransferDetail; label: string }[] = [
    { key: "namaPenerima", label: "Nama Penerima" },
    { key: "nomorPenerima", label: "Nomor/Rekening" },
  ];

  const metaFields: { key: keyof TransferDetail; label: string }[] = [
    { key: "tanggal", label: "Tanggal" },
    { key: "jam", label: "Waktu/Jam" },
    { key: "idTransaksi", label: "ID Transaksi" },
    { key: "metodePembayaran", label: "Metode" },
    { key: "pesan", label: "Pesan/Catatan" },
  ];

  return (
    <div className="glass-card rounded-2xl overflow-hidden border border-slate-800/80 bg-slate-900/20 shadow-xl animate-fadeIn">
      {/* Platform & Amount Hero Banner */}
      <div className={`p-6 border-b border-slate-800/80 bg-gradient-to-br from-slate-900/60 to-slate-950/40 relative overflow-hidden`}>
        {/* Glow overlay */}
        <div className={`absolute top-0 right-0 w-32 h-32 rounded-full blur-2xl opacity-20 -mr-6 -mt-6 bg-current ${currentPlatform.color}`}></div>
        
        <div className="flex items-center justify-between relative z-10">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-widest">
            Ekstraksi Otomatis
          </span>
          <span className={`px-3 py-1 rounded-full text-xs font-bold font-mono tracking-wider border uppercase ${currentPlatform.bg} ${currentPlatform.color} ${currentPlatform.border}`}>
            {currentPlatform.name}
          </span>
        </div>

        {/* Big Amount Card */}
        <div className="mt-4 flex flex-col justify-center relative z-10">
          <span className="text-xs text-slate-500 font-medium">Nominal Transaksi</span>
          {editingField === "nominal" ? (
            <div className="flex items-center space-x-2 mt-1">
              <input
                type="text"
                value={tempValue}
                onChange={(e) => setTempValue(e.target.value)}
                onBlur={() => handleEditSave("nominal")}
                onKeyDown={(e) => e.key === "Enter" && handleEditSave("nominal")}
                className="text-2xl font-bold bg-slate-950 border border-emerald-500/50 rounded px-2 py-1 text-emerald-400 font-mono w-full focus:ring-1 focus:ring-emerald-500 focus:outline-none"
                autoFocus
              />
              <button
                onClick={() => handleEditSave("nominal")}
                className="p-2 bg-emerald-500 hover:bg-emerald-600 rounded text-slate-950 transition-colors flex items-center justify-center"
              >
                <Check className="w-4 h-4 font-bold" />
              </button>
            </div>
          ) : (
            <div 
              onClick={() => handleEditStart("nominal", detail.nominal)}
              className={`text-3xl font-extrabold text-emerald-400 tracking-tight font-mono mt-1 flex items-center justify-between group ${onChange ? "cursor-pointer hover:bg-slate-900/40 p-1 rounded transition-all" : ""}`}
            >
              <span>{detail.nominal || "Rp 0"}</span>
              {onChange && (
                <Pencil className="h-4 w-4 text-slate-500 group-hover:text-emerald-400 opacity-0 group-hover:opacity-100 transition-all ml-2" />
              )}
            </div>
          )}
        </div>
      </div>

      {/* Main Metadata Grid */}
      <div className="p-6 space-y-6">
        
        {/* Section 1: Parties */}
        <div>
          <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-widest mb-3">Penerima</h4>
          <div className="space-y-3">
            {coreFields.map(({ key, label }) => {
              const val = detail[key];
              const isEditing = editingField === key;

              return (
                <div key={key} className="flex flex-col sm:flex-row sm:items-center justify-between py-2.5 border-b border-slate-800/40 last:border-0">
                  <span className="text-xs font-medium text-slate-400 mb-1 sm:mb-0">{label}</span>
                  
                  {isEditing ? (
                    <div className="flex items-center space-x-2 w-full sm:max-w-xs">
                      <input
                        type="text"
                        value={tempValue}
                        onChange={(e) => setTempValue(e.target.value)}
                        onBlur={() => handleEditSave(key)}
                        onKeyDown={(e) => e.key === "Enter" && handleEditSave(key)}
                        className="text-xs bg-slate-950 border border-slate-700 hover:border-emerald-500/50 rounded px-2 py-1 text-slate-200 w-full focus:ring-1 focus:ring-emerald-500 focus:outline-none font-mono"
                        autoFocus
                      />
                      <button onClick={() => handleEditSave(key)} className="px-2 py-1 bg-emerald-500 hover:bg-emerald-600 rounded text-slate-950 text-xs font-bold">
                        Simpan
                      </button>
                    </div>
                  ) : (
                    <div 
                      onClick={() => handleEditStart(key, val)}
                      className={`text-xs text-slate-200 font-mono font-medium max-w-xs truncate flex items-center justify-end group ${onChange ? "cursor-pointer hover:text-emerald-400 transition-colors" : ""}`}
                    >
                      <span className="truncate">{val || "-"}</span>
                      {onChange && (
                        <Pencil className="h-3 w-3 text-slate-600 group-hover:text-emerald-400 opacity-0 group-hover:opacity-100 transition-all ml-1.5 flex-shrink-0" />
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Section 2: Metadata */}
        <div>
          <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-widest mb-3">Detail Transaksi</h4>
          <div className="space-y-3 bg-slate-950/20 border border-slate-900 rounded-xl p-4">
            {metaFields.map(({ key, label }) => {
              const val = detail[key];
              const isEditing = editingField === key;

              return (
                <div key={key} className="flex flex-col sm:flex-row sm:items-center justify-between py-2 border-b border-slate-800/40 last:border-0">
                  <span className="text-xs font-medium text-slate-400 mb-1 sm:mb-0">{label}</span>
                  
                  {isEditing ? (
                    <div className="flex items-center space-x-2 w-full sm:max-w-xs">
                      <input
                        type="text"
                        value={tempValue}
                        onChange={(e) => setTempValue(e.target.value)}
                        onBlur={() => handleEditSave(key)}
                        onKeyDown={(e) => e.key === "Enter" && handleEditSave(key)}
                        className="text-xs bg-slate-950 border border-slate-700 hover:border-emerald-500/50 rounded px-2 py-1 text-slate-200 w-full focus:ring-1 focus:ring-emerald-500 focus:outline-none font-mono"
                        autoFocus
                      />
                      <button onClick={() => handleEditSave(key)} className="px-2 py-1 bg-emerald-500 hover:bg-emerald-600 rounded text-slate-950 text-xs font-bold">
                        Simpan
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center justify-end space-x-1.5 max-w-xs">
                      <div 
                        onClick={() => handleEditStart(key, val)}
                        className={`text-xs text-slate-300 font-mono truncate flex items-center group ${onChange ? "cursor-pointer hover:text-emerald-400 transition-colors" : ""}`}
                      >
                        <span className="truncate">{val || "-"}</span>
                        {onChange && (
                          <Pencil className="h-3 w-3 text-slate-600 group-hover:text-emerald-400 opacity-0 group-hover:opacity-100 transition-all ml-1.5 flex-shrink-0" />
                        )}
                      </div>
                      
                      {/* Copy button for Transaction ID and specific fields */}
                      {val && (key === "idTransaksi" || key === "nomorPenerima") && (
                        <button
                          onClick={() => handleCopy(val, label)}
                          className="p-1 hover:bg-slate-800 text-slate-500 hover:text-slate-300 rounded transition-colors"
                          title={`Salin ${label}`}
                        >
                          <Copy className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Info footer */}
        {onChange && (
          <p className="text-[10px] text-slate-500 text-center flex items-center justify-center gap-1">
            <Lightbulb className="w-3.5 h-3.5 text-emerald-500" />
            <span>Klik pada teks info di atas untuk mengedit langsung jika ada kesalahan OCR AI</span>
          </p>
        )}
      </div>
    </div>
  );
}
