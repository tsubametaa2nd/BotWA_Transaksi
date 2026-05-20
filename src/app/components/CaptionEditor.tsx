"use client";

import { useState } from "react";
import { MessageSquare, Phone, Video, CheckCheck } from "lucide-react";

interface CaptionEditorProps {
  caption: string;
  onChange: (caption: string) => void;
}

export default function CaptionEditor({
  caption,
  onChange,
}: CaptionEditorProps) {
  const [activeTab, setActiveTab] = useState<"edit" | "preview">("edit");

  // Format WhatsApp markdown into styled HTML for preview
  const formatWhatsAppMessage = (text: string) => {
    if (!text) return "<em>Belum ada teks caption...</em>";
    
    // Escape HTML characters
    let formatted = text
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");

    // Bold: *text* -> <strong>text</strong>
    formatted = formatted.replace(/\*(.*?)\*/g, "<strong>$1</strong>");

    // Italic: _text_ -> <em>text</em>
    formatted = formatted.replace(/_(.*?)_/g, "<em>$1</em>");

    // Strikethrough: ~text~ -> <del>text</del>
    formatted = formatted.replace(/~(.*?)~/g, "<del>$1</del>");

    // Monospace: `text` -> <code>text</code>
    formatted = formatted.replace(
      /`(.*?)`/g,
      "<code class='font-mono bg-emerald-950/40 text-emerald-300 px-1 rounded text-xs border border-emerald-800/30'>$1</code>"
    );

    // Line breaks
    formatted = formatted.replace(/\n/g, "<br/>");

    return formatted;
  };

  // Helper to insert WhatsApp markdown format around selected text
  const insertFormat = (marker: string) => {
    const textarea = document.getElementById("caption") as HTMLTextAreaElement;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const text = textarea.value;

    const selectedText = text.substring(start, end);
    const replacement = `${marker}${selectedText}${marker}`;

    const newCaption = text.substring(0, start) + replacement + text.substring(end);
    onChange(newCaption);

    // Refocus & set selection
    setTimeout(() => {
      textarea.focus();
      textarea.setSelectionRange(
        start + marker.length,
        end + marker.length
      );
    }, 50);
  };

  const textStats = {
    chars: caption.length,
    words: caption.trim() ? caption.trim().split(/\s+/).length : 0,
  };

  return (
    <div className="space-y-4">
      {/* Tab Switcher & Action bar */}
      <div className="flex items-center justify-between border-b border-slate-800/60 pb-2">
        <div className="flex space-x-1 p-0.5 bg-slate-950 rounded-lg border border-slate-900">
          <button
            type="button"
            onClick={() => setActiveTab("edit")}
            className={`px-3.5 py-1.5 rounded-md text-xs font-semibold transition-all duration-200 ${
              activeTab === "edit"
                ? "bg-slate-900 text-slate-100 shadow"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            Edit Teks
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("preview")}
            className={`px-3.5 py-1.5 rounded-md text-xs font-semibold transition-all duration-200 flex items-center gap-1.5 ${
              activeTab === "preview"
                ? "bg-slate-900 text-emerald-400 shadow"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            <span>Live Preview</span>
            <MessageSquare className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Quick formatting buttons - Only show when editing */}
        {activeTab === "edit" && (
          <div className="flex items-center space-x-1.5">
            <button
              type="button"
              onClick={() => insertFormat("*")}
              className="p-1.5 hover:bg-slate-800 text-slate-400 hover:text-slate-200 rounded border border-slate-800/60 hover:border-slate-700 text-xs font-extrabold w-8 h-8 flex items-center justify-center"
              title="Tebal (Bold)"
            >
              B
            </button>
            <button
              type="button"
              onClick={() => insertFormat("_")}
              className="p-1.5 hover:bg-slate-800 text-slate-400 hover:text-slate-200 rounded border border-slate-800/60 hover:border-slate-700 text-xs italic w-8 h-8 flex items-center justify-center"
              title="Miring (Italic)"
            >
              I
            </button>
            <button
              type="button"
              onClick={() => insertFormat("~")}
              className="p-1.5 hover:bg-slate-800 text-slate-400 hover:text-slate-200 rounded border border-slate-800/60 hover:border-slate-700 text-xs line-through w-8 h-8 flex items-center justify-center"
              title="Coret (Strikethrough)"
            >
              S
            </button>
            <button
              type="button"
              onClick={() => insertFormat("`")}
              className="p-1.5 hover:bg-slate-800 text-slate-400 hover:text-slate-200 rounded border border-slate-800/60 hover:border-slate-700 text-xs font-mono w-8 h-8 flex items-center justify-center"
              title="Monospace"
            >
              M
            </button>
          </div>
        )}
      </div>

      {/* Editor Content Area */}
      {activeTab === "edit" ? (
        <div className="space-y-2 animate-fadeIn">
          <div className="relative">
            <textarea
              id="caption"
              value={caption}
              onChange={(e) => onChange(e.target.value)}
              rows={6}
              className="w-full px-4 py-3 bg-slate-950/40 border border-slate-800 hover:border-slate-700 focus:border-emerald-500/50 rounded-xl focus:ring-1 focus:ring-emerald-500/30 focus:outline-none text-sm text-slate-100 placeholder-slate-600 resize-y transition-all font-sans leading-relaxed"
              placeholder="Caption WhatsApp akan muncul di sini otomatis setelah gambar screenshot dianalisis..."
            />
          </div>
          <div className="flex items-center justify-between text-[11px] text-slate-500">
            <p>Anda dapat menyesuaikan isi pesan di atas sebelum tombol kirim ditekan.</p>
            <p className="font-mono">
              {textStats.words} Kata | {textStats.chars} Karakter
            </p>
          </div>
        </div>
      ) : (
        /* Live WhatsApp Chat Mockup! */
        <div className="whatsapp-chat-bg border border-[#202c33] rounded-2xl overflow-hidden shadow-2xl h-[230px] flex flex-col animate-fadeIn">
          {/* Mockup Chat Header */}
          <div className="bg-[#202c33] px-4 py-2.5 flex items-center justify-between">
            <div className="flex items-center space-x-3">
              {/* WhatsApp green avatar */}
              <div className="w-8 h-8 rounded-full bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center text-emerald-400 font-bold text-xs">
                WA
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-100">WA Notifier Bot</p>
                <p className="text-[10px] text-emerald-400 font-medium">online</p>
              </div>
            </div>
            {/* Call icon mockup */}
            <div className="flex space-x-3.5 text-slate-400">
              <Phone className="w-4 h-4 hover:text-slate-200 cursor-pointer" />
              <Video className="w-4 h-4 hover:text-slate-200 cursor-pointer" />
            </div>
          </div>

          {/* Chat Bubble Container */}
          <div className="flex-1 p-4 overflow-y-auto flex flex-col justify-end">
            <div className="max-w-[85%] self-end bg-[#005c4b] border border-[#005c4b]/50 text-slate-100 rounded-lg rounded-tr-none px-3.5 py-2 shadow relative text-xs leading-relaxed">
              {/* Message content */}
              <div 
                dangerouslySetInnerHTML={{ __html: formatWhatsAppMessage(caption) }}
                className="whitespace-pre-wrap select-text break-words pr-8 font-sans"
              />
              
              {/* WhatsApp message metadata (timestamp & read receipts) */}
              <div className="absolute bottom-1 right-2 flex items-center space-x-1 text-[9px] text-slate-400 select-none">
                <span>{new Date().toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" })}</span>
                <CheckCheck className="w-3.5 h-3.5 text-sky-400" />
              </div>

              {/* Chat bubble pointer */}
              <div className="absolute top-0 -right-2.5 w-3 h-3 overflow-hidden">
                <div className="bg-[#005c4b] rotate-45 transform origin-top-left w-3.5 h-3.5 mt-0 ml-0.5 rounded-sm"></div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
