"use client";

import { useState, useEffect } from "react";
import { Phone, Trash2, Lightbulb, X, AlertTriangle } from "lucide-react";

interface RecipientInputProps {
  recipients: string[];
  onChange: (recipients: string[]) => void;
}

export default function RecipientInput({
  recipients,
  onChange,
}: RecipientInputProps) {
  const [inputValue, setInputValue] = useState("");
  const [savedNumbers, setSavedNumbers] = useState<string[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);

  // Load saved numbers from localStorage
  useEffect(() => {
    const saved = localStorage.getItem("savedNumbers");
    if (saved) {
      try {
        setSavedNumbers(JSON.parse(saved));
      } catch {
        setSavedNumbers([]);
      }
    }
  }, []);

  const addRecipient = (value: string) => {
    const trimmed = value.trim();
    if (!trimmed) return;

    // Support bulk parsing (Mature & Interesting Idea!)
    // Splits by commas, semicolons, newlines or spaces
    const candidateParts = trimmed.split(/[,;\s\n]+/).map(p => p.trim()).filter(Boolean);
    
    if (candidateParts.length === 0) return;

    const validNumbers: string[] = [];
    const invalidNumbers: string[] = [];
    const duplicateNumbers: string[] = [];

    candidateParts.forEach(num => {
      // Validate format
      if (!num.match(/^628\d{8,12}$/)) {
        invalidNumbers.push(num);
        return;
      }

      // Check duplicates
      if (recipients.includes(num) || validNumbers.includes(num)) {
        duplicateNumbers.push(num);
        return;
      }

      validNumbers.push(num);
    });

    if (invalidNumbers.length > 0) {
      alert(`⚠️ Format nomor tidak valid: ${invalidNumbers.join(", ")}\nGunakan format 628xxx (tanpa + atau spasi)`);
    }

    if (duplicateNumbers.length > 0 && validNumbers.length === 0) {
      alert("⚠️ Nomor sudah ditambahkan");
      return;
    }

    if (validNumbers.length > 0) {
      const newRecipients = [...recipients, ...validNumbers];
      onChange(newRecipients);
      setInputValue("");

      // Save to localStorage (keep last 10 unique numbers)
      const allNumbers = Array.from(new Set([...validNumbers, ...savedNumbers])).slice(
        0,
        10
      );
      setSavedNumbers(allNumbers);
      localStorage.setItem("savedNumbers", JSON.stringify(allNumbers));
    }
  };

  const removeRecipient = (number: string) => {
    onChange(recipients.filter((n) => n !== number));
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && inputValue.trim()) {
      e.preventDefault();
      addRecipient(inputValue);
    }
  };

  const selectSuggestion = (number: string) => {
    addRecipient(number);
    setShowSuggestions(false);
  };

  const deleteSavedNumber = (e: React.MouseEvent, number: string) => {
    e.stopPropagation(); // Prevent dropdown from selecting
    const updated = savedNumbers.filter(n => n !== number);
    setSavedNumbers(updated);
    localStorage.setItem("savedNumbers", JSON.stringify(updated));
  };

  // Helper to generate a colorful avatar background based on the last few digits of the number
  const getAvatarStyle = (number: string) => {
    const digit = parseInt(number.slice(-1)) || 0;
    const gradients = [
      "from-teal-500 to-emerald-600",
      "from-cyan-500 to-blue-600",
      "from-indigo-500 to-purple-600",
      "from-rose-500 to-pink-600",
      "from-amber-500 to-orange-600",
      "from-blue-500 to-sky-600",
      "from-emerald-500 to-green-600",
      "from-fuchsia-500 to-purple-600",
      "from-violet-500 to-indigo-600",
      "from-pink-500 to-rose-600",
    ];
    return gradients[digit % gradients.length];
  };

  return (
    <div className="space-y-4">
      {/* Input Label & Status */}
      <div className="flex items-center justify-between">
        <label className="block text-xs font-semibold text-slate-400 uppercase tracking-widest">
          Nomor Penerima WhatsApp
        </label>
        <span className="text-[10px] text-slate-500 font-medium">
          {recipients.length} Penerima Terpilih
        </span>
      </div>

      {/* Input & Add Button Field */}
      <div className="relative">
        <div className="flex space-x-2">
          <div className="relative flex-1">
            {/* Custom search icon */}
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
              <Phone className="h-4 w-4" />
            </div>
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={handleKeyDown}
              onFocus={() => setShowSuggestions(true)}
              onBlur={() => setTimeout(() => setShowSuggestions(false), 250)}
              placeholder="Contoh: 628123456789"
              className="w-full pl-9 pr-4 py-2.5 bg-slate-950/40 border border-slate-800 hover:border-slate-700 focus:border-emerald-500/50 rounded-xl focus:outline-none focus:ring-1 focus:ring-emerald-500/30 text-sm text-slate-100 font-mono placeholder-slate-600 transition-all"
            />
          </div>
          
          <button
            type="button"
            onClick={() => addRecipient(inputValue)}
            disabled={!inputValue.trim()}
            className="px-5 py-2.5 bg-emerald-500 hover:bg-emerald-600 disabled:bg-slate-800 disabled:text-slate-600 hover:scale-[1.02] active:scale-[0.98] text-slate-950 rounded-xl font-semibold text-sm transition-all shadow-lg shadow-emerald-500/10 hover:shadow-emerald-500/20 flex items-center space-x-1.5 cursor-pointer"
          >
            <span>Tambah</span>
          </button>
        </div>

        {/* Custom Suggestions Dropdown */}
        {showSuggestions && savedNumbers.length > 0 && (
          <div className="absolute z-30 w-full mt-1.5 bg-slate-900/95 backdrop-blur-xl border border-slate-800 rounded-xl shadow-2xl overflow-hidden animate-fadeIn">
            <div className="p-2">
              <div className="px-3 py-1.5 flex items-center justify-between border-b border-slate-800/40 mb-1">
                <span className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider">
                  Riwayat Nomor
                </span>
                <span className="text-[9px] text-slate-600">Klik untuk menambahkan</span>
              </div>
              <div className="max-h-48 overflow-y-auto space-y-0.5 pr-1">
                {savedNumbers.map((number) => (
                  <div
                    key={number}
                    onClick={() => selectSuggestion(number)}
                    className="w-full flex items-center justify-between px-3 py-2 hover:bg-slate-800/70 rounded-lg text-xs font-mono text-slate-300 hover:text-emerald-400 transition-all cursor-pointer group"
                  >
                    <div className="flex items-center space-x-2">
                      <div className={`w-5 h-5 rounded-full bg-gradient-to-br ${getAvatarStyle(number)} flex items-center justify-center text-[8px] font-bold text-white shadow-sm`}>
                        {number.slice(-2)}
                      </div>
                      <span>{number}</span>
                    </div>
                    <button
                      type="button"
                      onClick={(e) => deleteSavedNumber(e, number)}
                      className="p-1 hover:bg-slate-700/80 hover:text-rose-400 rounded-md transition-colors text-slate-600"
                      title="Hapus dari riwayat"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Formatting & Instruction Text */}
      <div className="text-[10px] text-slate-500 leading-normal flex items-start space-x-1.5">
        <Lightbulb className="w-3.5 h-3.5 text-emerald-500 flex-shrink-0 mt-0.5" />
        <span>
          Format: <span className="font-mono text-slate-400">628xxx</span> (tanpa + atau spasi). 
          Dukungan input masal: Anda dapat memisahkan beberapa nomor menggunakan koma, spasi, atau baris baru untuk diimpor sekaligus.
        </span>
      </div>

      {/* Chip Tag Recipients List */}
      {recipients.length > 0 && (
        <div className="space-y-2.5 pt-2 border-t border-slate-800/40">
          <div className="flex flex-wrap gap-2 max-h-36 overflow-y-auto pr-1">
            {recipients.map((number, index) => (
              <div
                key={number}
                className="flex items-center space-x-2 bg-slate-900 border border-slate-800/80 pl-1.5 pr-2.5 py-1 rounded-full text-xs font-mono text-slate-300 hover:border-emerald-500/20 transition-all hover:bg-slate-900/80 group animate-fadeIn"
              >
                {/* Visual Avatar Tag */}
                <div className={`w-5 h-5 rounded-full bg-gradient-to-br ${getAvatarStyle(number)} flex items-center justify-center text-[8px] font-bold text-white shadow-sm`}>
                  {number.slice(-2)}
                </div>
                <span>{number}</span>
                <button
                  type="button"
                  onClick={() => removeRecipient(number)}
                  className="text-slate-500 hover:text-rose-400 transition-colors focus:outline-none w-3.5 h-3.5 rounded-full hover:bg-slate-800 flex items-center justify-center cursor-pointer"
                  title="Hapus"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
