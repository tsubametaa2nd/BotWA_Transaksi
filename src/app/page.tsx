"use client";

import { useState } from "react";
import UploadZone from "@/app/components/UploadZone";
import ExtractedDetail from "@/app/components/ExtractedDetail";
import CaptionEditor from "@/app/components/CaptionEditor";
import SendButton from "@/app/components/SendButton";
import SessionManager from "@/app/components/SessionManager";
import LogTable from "@/app/components/LogTable";
import RecipientInput from "@/app/components/RecipientInput";
import WhatsappStatus from "@/app/components/WhatsappStatus";
import { AnalyzeResult, TransferDetail } from "@/types/transfer";
import { MessageSquare, AlertTriangle, X, CheckCircle2, Sparkles } from "lucide-react";

export default function Home() {
  const [file, setFile] = useState<File | null>(null);
  const [result, setResult] = useState<AnalyzeResult | null>(null);
  const [caption, setCaption] = useState<string>("");
  const [recipients, setRecipients] = useState<string[]>([]);
  const [selectedSender, setSelectedSender] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const handleFileSelect = (selectedFile: File) => {
    setFile(selectedFile);
    setResult(null);
    setCaption("");
    setError(null);
    setSuccess(null);
  };

  const handleAnalyze = async () => {
    if (!file) return;

    setIsAnalyzing(true);
    setError(null);
    setSuccess(null);

    try {
      const formData = new FormData();
      formData.append("image", file);

      const response = await fetch("/api/analyze", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Gagal menganalisis gambar screenshot");
      }

      const data: AnalyzeResult = await response.json();
      setResult(data);
      setCaption(data.caption);
    } catch (err) {
      const error = err as Error;
      setError(error.message);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleDetailChange = (updatedDetail: TransferDetail) => {
    if (!result) return;
    
    // Update local detail state
    const updatedResult = { ...result, detail: updatedDetail };
    setResult(updatedResult);

    // Mature & Intelligent Feature: Auto-update caption variables locally when edited!
    // Try to replace values like names and nominal inside the caption dynamically.
    let updatedCaption = caption;
    
    if (result.detail.namaPenerima && updatedDetail.namaPenerima && result.detail.namaPenerima !== updatedDetail.namaPenerima) {
      updatedCaption = updatedCaption.replace(result.detail.namaPenerima, updatedDetail.namaPenerima);
    }
    if (result.detail.nominal && updatedDetail.nominal && result.detail.nominal !== updatedDetail.nominal) {
      updatedCaption = updatedCaption.replace(result.detail.nominal, updatedDetail.nominal);
    }
    if (result.detail.idTransaksi && updatedDetail.idTransaksi && result.detail.idTransaksi !== updatedDetail.idTransaksi) {
      updatedCaption = updatedCaption.replace(result.detail.idTransaksi, updatedDetail.idTransaksi);
    }
    
    setCaption(updatedCaption);
  };

  const handleSend = async () => {
    if (!file || !caption || recipients.length === 0 || !selectedSender) return;

    setIsSending(true);
    setError(null);
    setSuccess(null);

    try {
      const formData = new FormData();
      formData.append("image", file);
      formData.append("caption", caption);
      formData.append("targetNumbers", recipients.join(","));
      formData.append("senderPhone", selectedSender);

      const response = await fetch("/api/send-multi", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Gagal mengirim pesan WhatsApp");
      }

      const data = await response.json();

      // Show detailed success/error feedback
      const { success: successNumbers, failed: failedNumbers } = data.results as {
        success: string[];
        failed: { number: string; error: string }[];
      };
      
      if (failedNumbers.length === 0) {
        setSuccess(
          `✅ Notifikasi sukses terkirim dari ${selectedSender} ke ${successNumbers.length} nomor penerima!`
        );
      } else if (successNumbers.length === 0) {
        throw new Error(
          `❌ Gagal mengirim ke semua nomor: ${failedNumbers.map((f) => f.number).join(", ")}`
        );
      } else {
        setSuccess(
          `⚠️ Pengiriman sebagian berhasil: ${successNumbers.length} terkirim, ${failedNumbers.length} nomor gagal.`
        );
      }

      // Automatically reset form state after 4 seconds of success
      setTimeout(() => {
        setFile(null);
        setResult(null);
        setCaption("");
        setSuccess(null);
      }, 4000);
    } catch (err) {
      const error = err as Error;
      setError(error.message);
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="relative min-h-screen font-sans selection:bg-emerald-500/30 selection:text-emerald-300 pb-12">
      {/* Visual cyber backgrounds */}
      <div className="grid-overlay"></div>
      <div className="radial-glow-emerald"></div>
      <div className="radial-glow-indigo"></div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        
        {/* Modern App Header */}
        <header className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 pb-6 border-b border-slate-900">
          <div>
            <div className="flex items-center space-x-2.5">
              {/* Brand Logo icon mockup */}
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-emerald-500 to-teal-600 shadow-lg shadow-emerald-500/20 flex items-center justify-center text-slate-950">
                <MessageSquare className="h-5.5 w-5.5" />
              </div>
              <div>
                <h1 className="text-xl sm:text-2xl font-black text-slate-100 tracking-tight flex items-center gap-2">
                  WA Transfer Notifier
                  <span className="text-[10px] tracking-widest font-mono font-bold bg-slate-900 border border-slate-800 text-emerald-400 px-2 py-0.5 rounded-md uppercase">v2.0</span>
                </h1>
                <p className="text-xs text-slate-500 mt-0.5">
                  Unggah bukti transfer ➔ Ekstraksi AI ➔ Kirim WhatsApp Instan
                </p>
              </div>
            </div>
          </div>
        </header>

        {/* Global Connection Health Status */}
        <WhatsappStatus />

        {/* Floating Notification Alerts */}
        {error && (
          <div className="glass-card bg-rose-500/5 border border-rose-500/25 rounded-2xl p-4 flex items-start space-x-3 shadow-xl animate-fadeIn">
            <AlertTriangle className="w-5 h-5 text-rose-400 flex-shrink-0 mt-0.5" />
            <div className="flex-1">
              <h4 className="text-xs font-bold text-rose-400 uppercase tracking-wider">Terjadi Kendala</h4>
              <p className="text-xs text-rose-300/90 mt-1 leading-relaxed">{error}</p>
            </div>
            <button onClick={() => setError(null)} className="text-slate-500 hover:text-slate-400 cursor-pointer flex items-center justify-center p-1 rounded-md hover:bg-slate-800/40">
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {success && (
          <div className="glass-card bg-emerald-500/5 border border-emerald-500/25 rounded-2xl p-4 flex items-start space-x-3 shadow-xl animate-fadeIn">
            <CheckCircle2 className="w-5 h-5 text-emerald-400 flex-shrink-0 mt-0.5" />
            <div className="flex-1">
              <h4 className="text-xs font-bold text-emerald-400 uppercase tracking-wider">Aksi Berhasil</h4>
              <p className="text-xs text-emerald-300/90 mt-1 leading-relaxed">{success}</p>
            </div>
            <button onClick={() => setSuccess(null)} className="text-slate-500 hover:text-slate-400 cursor-pointer flex items-center justify-center p-1 rounded-md hover:bg-slate-800/40">
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Main Workspace Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* LEFT 2 COLUMNS: Workflows (Upload -> Edit -> Send) */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* Step 1: Upload Screenshots */}
            <div className="glass-card rounded-3xl p-6 bg-slate-900/10 border border-slate-900/80">
              <div className="flex items-center space-x-2 mb-4">
                <span className="w-5 h-5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center text-[10px] font-black font-mono">1</span>
                <h2 className="text-sm font-semibold text-slate-200 uppercase tracking-wider">
                  Unggah Bukti Transfer
                </h2>
              </div>
              <UploadZone file={file} onFileSelect={handleFileSelect} />
            </div>

            {/* Step 2: Analyze Trigger Button */}
            {file && !result && (
              <div className="glass-card rounded-3xl p-4 bg-slate-900/10 border border-slate-900/80">
                <button
                  onClick={handleAnalyze}
                  disabled={isAnalyzing}
                  className="w-full relative overflow-hidden bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-400 hover:to-indigo-500 text-white font-bold py-3.5 px-6 rounded-2xl transition-all duration-300 flex items-center justify-center space-x-2 shadow-lg shadow-indigo-500/10 active:scale-[0.98] group cursor-pointer"
                >
                  {isAnalyzing ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white/20 border-t-white rounded-full animate-spin"></div>
                      <span className="text-xs uppercase tracking-widest font-extrabold text-white">Mengekstrak Bukti Transfer...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-5 w-5 group-hover:scale-110 transition-transform text-white" />
                      <span className="text-xs uppercase tracking-widest font-extrabold text-white">Analisis Gambar AI</span>
                    </>
                  )}
                </button>
              </div>
            )}

            {/* Step 3: Extracted Details */}
            {result && (
              <div className="glass-card rounded-3xl p-6 bg-slate-900/10 border border-slate-900/80">
                <div className="flex items-center space-x-2 mb-4">
                  <span className="w-5 h-5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center text-[10px] font-black font-mono">2</span>
                  <h2 className="text-sm font-semibold text-slate-200 uppercase tracking-wider">
                    Detail Hasil Analisis
                  </h2>
                </div>
                <ExtractedDetail detail={result.detail} onChange={handleDetailChange} />
              </div>
            )}

            {/* Step 4: Caption Mockup Editor */}
            {result && (
              <div className="glass-card rounded-3xl p-6 bg-slate-900/10 border border-slate-900/80">
                <div className="flex items-center space-x-2 mb-4">
                  <span className="w-5 h-5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center text-[10px] font-black font-mono">3</span>
                  <h2 className="text-sm font-semibold text-slate-200 uppercase tracking-wider">
                    Sesuaikan Caption WhatsApp
                  </h2>
                </div>
                <CaptionEditor caption={caption} onChange={setCaption} />
              </div>
            )}

            {/* Step 5: Recipient Input Selection */}
            {result && (
              <div className="glass-card rounded-3xl p-6 bg-slate-900/10 border border-slate-900/80">
                <div className="flex items-center space-x-2 mb-4">
                  <span className="w-5 h-5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center text-[10px] font-black font-mono">4</span>
                  <h2 className="text-sm font-semibold text-slate-200 uppercase tracking-wider">
                    Nomor WhatsApp Penerima
                  </h2>
                </div>
                <RecipientInput recipients={recipients} onChange={setRecipients} />
              </div>
            )}

            {/* Step 6: Final Sending Panel */}
            {result && (
              <div className="glass-card rounded-3xl p-6 bg-slate-900/10 border border-slate-900/80 space-y-4">
                <div className="flex items-center space-x-2">
                  <span className="w-5 h-5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center text-[10px] font-black font-mono">5</span>
                  <h2 className="text-sm font-semibold text-slate-200 uppercase tracking-wider">
                    Eksekusi Pengiriman
                  </h2>
                </div>

                {/* Warning message if sender number isn't selected */}
                {!selectedSender ? (
                  <div className="bg-amber-500/5 border border-amber-500/20 rounded-2xl p-4 flex items-start space-x-3 animate-fadeIn">
                    <AlertTriangle className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />
                    <div>
                      <h5 className="text-xs font-bold text-amber-400 uppercase tracking-wider">Pilih Nomor Pengirim</h5>
                      <p className="text-[11px] text-amber-300/80 mt-1 leading-normal">
                        Silakan pilih atau tambahkan akun WhatsApp pengirim aktif di menu kolom kanan sebelum notifikasi dapat dikirim.
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="bg-emerald-500/5 border border-emerald-500/15 rounded-2xl p-3.5 flex items-center justify-between animate-fadeIn text-xs">
                    <div className="flex items-center space-x-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                      <span className="text-slate-400">Pesan akan dikirim menggunakan akun:</span>
                    </div>
                    <span className="font-mono font-bold text-emerald-400 bg-emerald-500/10 px-2.5 py-1 border border-emerald-500/20 rounded-lg">
                      {selectedSender}
                    </span>
                  </div>
                )}

                <SendButton
                  disabled={!file || !caption || recipients.length === 0 || !selectedSender}
                  loading={isSending}
                  onClick={handleSend}
                />

                {recipients.length === 0 && (
                  <div className="text-[10px] text-center text-amber-400/80 font-medium flex items-center justify-center gap-1.5">
                    <AlertTriangle className="w-3.5 h-3.5" />
                    <span>Wajib menambahkan minimal 1 nomor handphone penerima terlebih dahulu.</span>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* RIGHT 1 COLUMN: Settings & Monitors (Sessions & Logs) */}
          <div className="space-y-6">
            
            {/* Account & Session Managers */}
            <div className="glass-card rounded-3xl p-6 bg-slate-900/10 border border-slate-900/80 shadow-lg">
              <SessionManager
                onSelectSession={setSelectedSender}
                selectedSession={selectedSender}
              />
            </div>

            {/* Delivery Logs */}
            <div className="glass-card rounded-3xl p-6 bg-slate-900/10 border border-slate-900/80 shadow-lg">
              <LogTable />
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}
