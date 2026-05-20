"use client";

import { useCallback, useState, useEffect } from "react";
import { Upload, RefreshCw, Lightbulb } from "lucide-react";

interface UploadZoneProps {
  file: File | null;
  onFileSelect: (file: File) => void;
}

export default function UploadZone({ file, onFileSelect }: UploadZoneProps) {
  const [isDragActive, setIsDragActive] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  // Update image preview whenever file changes
  useEffect(() => {
    if (!file) {
      setPreviewUrl(null);
      return;
    }
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  // Handle drop event
  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragActive(false);
      const droppedFile = e.dataTransfer.files[0];
      if (droppedFile && droppedFile.type.startsWith("image/")) {
        onFileSelect(droppedFile);
      }
    },
    [onFileSelect],
  );

  // Handle file select change
  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const selectedFile = e.target.files?.[0];
      if (selectedFile) {
        onFileSelect(selectedFile);
      }
    },
    [onFileSelect],
  );

  // Clipboard Paste Support (Mature & Interesting Idea!)
  useEffect(() => {
    const handlePaste = (e: ClipboardEvent) => {
      const items = e.clipboardData?.items;
      if (!items) return;

      for (let i = 0; i < items.length; i++) {
        if (items[i].type.startsWith("image/")) {
          const file = items[i].getAsFile();
          if (file) {
            onFileSelect(file);
            break;
          }
        }
      }
    };

    window.addEventListener("paste", handlePaste);
    return () => window.removeEventListener("paste", handlePaste);
  }, [onFileSelect]);

  const removeFile = useCallback(() => {
    // We can clear selection by setting file to null. However, parent manages file.
    // In our case, we select a file, and page.tsx handleFileSelect will be called when selecting a new file.
    // To trigger resetting, page.tsx doesn't have a direct clear hook, but we can instruct users to click to upload again.
    // Let's make an option to trigger selecting another file.
  }, []);

  return (
    <div className="space-y-4">
      {/* Drag & Drop Area */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragActive(true);
        }}
        onDragLeave={() => setIsDragActive(false)}
        onDrop={handleDrop}
        className={`relative overflow-hidden rounded-2xl border-2 border-dashed transition-all duration-300 p-8 text-center cursor-pointer flex flex-col items-center justify-center min-h-[180px] group ${
          isDragActive
            ? "border-emerald-500 bg-emerald-500/10 shadow-[0_0_20px_rgba(16,185,129,0.2)]"
            : file
            ? "border-slate-700 bg-slate-900/30 hover:border-slate-600"
            : "border-slate-800 bg-slate-900/10 hover:border-emerald-500/50 hover:bg-emerald-500/[0.02]"
        }`}
      >
        <input
          type="file"
          accept="image/*"
          onChange={handleChange}
          className="hidden"
          id="file-upload"
        />
        <label htmlFor="file-upload" className="cursor-pointer w-full h-full flex flex-col items-center justify-center space-y-4">
          {/* Animated upload icon */}
          <div className={`p-4 rounded-full bg-slate-900/80 border border-slate-800 transition-all duration-300 flex items-center justify-center ${
            isDragActive 
              ? "scale-110 border-emerald-500 text-emerald-400 bg-emerald-950/20" 
              : "group-hover:scale-105 group-hover:border-emerald-500/30 group-hover:text-emerald-400"
          }`}>
            <Upload
              className={`h-8 w-8 text-slate-400 group-hover:text-emerald-400 transition-colors duration-300 ${
                isDragActive ? "text-emerald-400 animate-bounce" : ""
              }`}
            />
          </div>

          <div className="space-y-1">
            <p className="text-base font-medium text-slate-200">
              {isDragActive ? (
                <span className="text-emerald-400">Lepaskan file di sini...</span>
              ) : (
                <>
                  <span className="text-emerald-400 hover:text-emerald-300 font-semibold transition-colors duration-200">
                    Klik untuk upload
                  </span>{" "}
                  atau drag & drop
                </>
              )}
            </p>
            <p className="text-xs text-slate-500">
              Dukung PNG, JPG, WebP (Maksimal 5MB)
            </p>
            <span className="inline-flex items-center gap-1.5 mt-2 px-2.5 py-0.5 rounded-full text-[10px] font-medium bg-slate-900 text-slate-400 border border-slate-800">
              <Lightbulb className="w-3.5 h-3.5 text-emerald-400" />
              <span>Tips: Anda bisa menekan <kbd className="text-emerald-400 font-semibold font-mono">Ctrl+V</kbd> untuk paste screenshot langsung</span>
            </span>
          </div>
        </label>
      </div>

      {/* Selected File Preview Card */}
      {file && previewUrl && (
        <div className="glass-card rounded-2xl p-4 border border-slate-800/80 bg-slate-900/30 flex items-center space-x-4 animate-fadeIn">
          <div className="relative group overflow-hidden rounded-xl border border-slate-800 aspect-square w-20 h-20 bg-slate-950 flex-shrink-0 flex items-center justify-center">
            <img
              src={previewUrl}
              alt="Preview Screenshot"
              className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
            />
            <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity duration-300">
              <span className="text-[10px] font-medium text-slate-300 uppercase tracking-wider">Preview</span>
            </div>
          </div>
          
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-slate-200 truncate" title={file.name}>
              {file.name}
            </p>
            <div className="flex items-center space-x-2.5 mt-1">
              <span className="text-xs text-slate-400 font-medium font-mono">
                {(file.size / 1024).toFixed(1)} KB
              </span>
              <span className="w-1.5 h-1.5 rounded-full bg-slate-700"></span>
              <span className="text-[10px] font-semibold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded-full uppercase tracking-wider">
                Siap Analisis
              </span>
            </div>
          </div>

          <label
            htmlFor="file-upload"
            className="p-2 hover:bg-slate-800 text-slate-400 hover:text-emerald-400 rounded-xl transition-all duration-200 cursor-pointer flex items-center justify-center border border-transparent hover:border-slate-700"
            title="Ganti Gambar"
          >
            <RefreshCw className="h-5 w-5" />
          </label>
        </div>
      )}
    </div>
  );
}
