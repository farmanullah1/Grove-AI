import React, { useState, useEffect } from "react";
import { Trash2, Heart, Calendar, Smile, Compass, Sparkles, BookOpen, ChevronRight, PlayCircle, MessageSquareQuote, Check } from "lucide-react";

interface GratitudeJournalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectSuggestionPrompt: (text: string) => void;
}

export interface GratitudeEntry {
  id: string;
  date: string; // ISO Date String
  mood: "calm" | "grounded" | "inspired" | "joyful" | "serene";
  gratitude1: string;
  gratitude2: string;
  gratitude3: string;
  reflection: string;
}

const MOODS = [
  { id: "calm", emoji: "🌱", label: "Calm" },
  { id: "grounded", emoji: "🌲", label: "Grounded" },
  { id: "inspired", emoji: "🌅", label: "Inspired" },
  { id: "joyful", emoji: "☀️", label: "Joyful" },
  { id: "serene", emoji: "🌊", label: "Serene" },
] as const;

export function GratitudeJournal({ isOpen, onClose, onSelectSuggestionPrompt }: GratitudeJournalProps) {
  const [entries, setEntries] = useState<GratitudeEntry[]>(() => {
    const saved = localStorage.getItem("grove_gratitude_journal");
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error("Could not parse gratitude journal", e);
      }
    }
    return [];
  });

  const [mood, setMood] = useState<GratitudeEntry["mood"]>("calm");
  const [gratitude1, setGratitude1] = useState("");
  const [gratitude2, setGratitude2] = useState("");
  const [gratitude3, setGratitude3] = useState("");
  const [reflection, setReflection] = useState("");
  const [successMsg, setSuccessMsg] = useState(false);

  useEffect(() => {
    localStorage.setItem("grove_gratitude_journal", JSON.stringify(entries));
  }, [entries]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!gratitude1.trim() && !gratitude2.trim() && !gratitude3.trim() && !reflection.trim()) {
      alert("Please jot down at least one thought of gratitude or reflection before logging!");
      return;
    }

    const newEntry: GratitudeEntry = {
      id: crypto.randomUUID(),
      date: new Date().toISOString(),
      mood,
      gratitude1: gratitude1.trim(),
      gratitude2: gratitude2.trim(),
      gratitude3: gratitude3.trim(),
      reflection: reflection.trim(),
    };

    setEntries((prev) => [newEntry, ...prev]);
    
    // Reset state
    setGratitude1("");
    setGratitude2("");
    setGratitude3("");
    setReflection("");
    setMood("calm");
    setSuccessMsg(true);
    setTimeout(() => setSuccessMsg(false), 3000);
  };

  const handleDelete = (id: string) => {
    if (window.confirm("Do you wish to delete this beautiful memory from your ledger?")) {
      setEntries((prev) => prev.filter((item) => item.id !== id));
    }
  };

  // Function to request AI Critique or Socratic reflection of weekly entries
  const handleConsultAI = (entry: GratitudeEntry) => {
    const gratitudeSummary = [entry.gratitude1, entry.gratitude2, entry.gratitude3]
      .filter(Boolean)
      .map((g, idx) => `${idx + 1}. ${g}`)
      .join("\n");

    const prompt = `I would appreciate some gentle, encouraging reflection on today's Gratitude Log entry:
My energy level state: ${entry.mood.toUpperCase()}

Things I am grateful for today:
${gratitudeSummary || "No explicit logs"}

Reflections of my heart:
"${entry.reflection || "A quiet, wordless time."}"

Socratic Guide, please offer me a thoughtful perspective, ask a calming question that sparks inner discovery, and lead me into a peaceful state of mind.`;
    
    onSelectSuggestionPrompt(prompt);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-[#121210]/50 backdrop-blur-md z-50 flex items-center justify-center p-4 overflow-y-auto animate-fade-in">
      <div className="absolute inset-0" onClick={onClose} />
      
      <div className="relative w-full max-w-2xl bg-[#F5F5F0] border border-[#D9D9CF] rounded-3xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
        {/* Header Ribbon */}
        <div className="bg-[#E9E9E0] border-b border-[#D9D9CF] p-5 flex items-center justify-between sticky top-0 z-10">
          <div className="flex items-center gap-2">
            <Heart className="h-5 w-5 text-[#E2725B] fill-[#E2725B] animate-pulse" />
            <span className="font-serif font-bold text-[#4A4A3F] text-sm uppercase tracking-wider">
              Grove Gratitude Ledger & Reflection Space
            </span>
          </div>
          <button
            onClick={onClose}
            className="text-xs font-bold text-[#9A9A8B] hover:text-[#4A4A3F] hover:bg-[#D9D9CF]/40 uppercase tracking-widest px-3 py-1.5 rounded-lg border border-[#D9D9CF] bg-white transition-all cursor-pointer"
          >
            Close Space
          </button>
        </div>

        {/* Content Body - Split screen (Form on left/top, History ledger on right/bottom) */}
        <div className="flex-1 overflow-y-auto p-6 grid grid-cols-1 md:grid-cols-12 gap-6 leading-relaxed">
          
          {/* Form Side - md:col-span-7 */}
          <div className="md:col-span-12 lg:col-span-7 space-y-4">
            <div className="bg-white p-5 rounded-2xl border border-[#D9D9CF] shadow-xs">
              <h3 className="font-serif font-bold text-xs text-[#4A4A3F] uppercase tracking-wider mb-2 flex items-center gap-1.5">
                <Smile className="h-4 w-4 text-[#8A9A5B]" />
                Jot Down Your Present Reflections
              </h3>
              <p className="text-[11px] text-[#9A9A8B] mb-4">
                Reflecting on small sparks of joy alters the baseline frequency of neural focus. Give shape to details of today.
              </p>

              {successMsg && (
                <div className="bg-[#FFEFEA] border border-[#E2725B]/30 rounded-xl p-3 mb-4 text-xs font-bold text-[#E2725B] flex items-center gap-2 animate-fade-in">
                  <Check className="h-4 w-4" />
                  Your mindful reflection has been logged in your local ledger!
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                {/* Mood picker */}
                <div className="space-y-1.5">
                  <label className="text-[9px] font-bold text-[#9A9A8B] uppercase tracking-wider block">
                    Choose Your Current Mind State:
                  </label>
                  <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none">
                    {MOODS.map((m) => {
                      const isSelected = mood === m.id;
                      return (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => setMood(m.id)}
                          className={`flex-1 min-w-[70px] text-center p-2 rounded-xl border text-[11px] font-bold transition-all duration-300 cursor-pointer select-none border-b-2 flex flex-col items-center gap-1 ${
                            isSelected
                              ? "bg-amber-500/10 border-amber-500 text-amber-900 scale-103"
                              : "bg-[#FBFBFA] border-[#D9D9CF]/70 text-[#9A9A8B] hover:bg-[#E9E9E0]/20"
                          }`}
                        >
                          <span className="text-xl">{m.emoji}</span>
                          <span>{m.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* 3 items of gratitude */}
                <div className="space-y-2">
                  <label className="text-[9px] font-bold text-[#9A9A8B] uppercase tracking-wider block">
                    What are three pleasant things you are glad to have experienced?
                  </label>
                  <div className="space-y-2">
                    <div className="relative">
                      <span className="absolute left-3 top-2.5 text-xs font-mono font-bold text-[#B9B9AF]">1.</span>
                      <input
                        type="text"
                        value={gratitude1}
                        onChange={(e) => setGratitude1(e.target.value)}
                        placeholder="A warm stream of sunlight in the afternoon... "
                        className="w-full bg-[#FBFBFA] border border-[#D9D9CF]/80 rounded-xl py-2 pl-8 pr-3 text-xs focus:outline-hidden text-[#4A4A3F] focus:border-[#8A9A5B]"
                      />
                    </div>
                    <div className="relative">
                      <span className="absolute left-3 top-2.5 text-xs font-mono font-bold text-[#B9B9AF]">2.</span>
                      <input
                        type="text"
                        value={gratitude2}
                        onChange={(e) => setGratitude2(e.target.value)}
                        placeholder="The smooth aroma of robust green matcha..."
                        className="w-full bg-[#FBFBFA] border border-[#D9D9CF]/80 rounded-xl py-2 pl-8 pr-3 text-xs focus:outline-hidden text-[#4A4A3F] focus:border-[#8A9A5B]"
                      />
                    </div>
                    <div className="relative">
                      <span className="absolute left-3 top-2.5 text-xs font-mono font-bold text-[#B9B9AF]">3.</span>
                      <input
                        type="text"
                        value={gratitude3}
                        onChange={(e) => setGratitude3(e.target.value)}
                        placeholder="Finding a beautiful shell or quiet book read..."
                        className="w-full bg-[#FBFBFA] border border-[#D9D9CF]/80 rounded-xl py-2 pl-8 pr-3 text-xs focus:outline-hidden text-[#4A4A3F] focus:border-[#8A9A5B]"
                      />
                    </div>
                  </div>
                </div>

                {/* Reflection area */}
                <div className="space-y-1">
                  <label className="text-[9px] font-bold text-[#9A9A8B] uppercase tracking-wider block">
                    Pen your deeper thoughts or feelings:
                  </label>
                  <textarea
                    rows={3}
                    value={reflection}
                    onChange={(e) => setReflection(e.target.value)}
                    placeholder="Describe how your body feels, some gentle closure to yesterday's rush, or any quiet observation..."
                    className="w-full bg-[#FBFBFA] border border-[#D9D9CF]/80 rounded-xl p-3 text-xs focus:outline-hidden text-[#4A4A3F] focus:border-[#8A9A5B] resize-none"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 rounded-xl bg-[#8A9A5B] hover:bg-[#78884F] text-white font-bold text-xs uppercase tracking-wider border-b-2 border-[#708048] transition-all cursor-pointer shadow-xs hover:shadow-md"
                >
                  🌾 Add Thoughts to Ledger
                </button>
              </form>
            </div>
          </div>

          {/* Ledger Side - md:col-span-5 */}
          <div className="md:col-span-12 lg:col-span-5 flex flex-col h-full space-y-4">
            <div className="bg-[#EAEAE0]/40 border border-[#D9D9CF] rounded-2xl p-4 flex-1 flex flex-col min-h-[300px]">
              <div className="flex items-center justify-between border-b border-[#D9D9CF] pb-2 mb-3">
                <span className="font-serif font-bold text-xs text-[#4A4A3F] uppercase tracking-wider flex items-center gap-1.5 font-mono">
                  <BookOpen className="h-4 w-4 text-[#8A9A5B]" />
                  MIND LEDGER ({entries.length})
                </span>
                {entries.length > 0 && (
                  <button
                    onClick={() => {
                      if (window.confirm("Are you absolutely sure you want to initialize and wipe clean your entire journaling ledger of history?")) {
                        setEntries([]);
                      }
                    }}
                    className="text-[9px] text-[#E2725B] font-bold hover:underline cursor-pointer uppercase tracking-wider"
                  >
                    Clear Ledger
                  </button>
                )}
              </div>

              {entries.length === 0 ? (
                <div className="flex-1 flex flex-col items-center justify-center text-center p-6 text-[#9A9A8B]">
                  <Compass className="h-8 w-8 text-[#D9D9CF] mb-2 animate-spin-slow" />
                  <p className="text-xs font-serif italic">Your ledger lies silent.</p>
                  <p className="text-[10px] mt-1">Begin journaling your cozy reflections on the left panel to enrich your days.</p>
                </div>
              ) : (
                <div className="space-y-3 overflow-y-auto max-h-[460px] scrollbar-thin pr-1 flex-1">
                  {entries.map((entry) => {
                    const findMood = MOODS.find((m) => m.id === entry.mood);
                    const formattedDate = new Date(entry.date).toLocaleDateString(undefined, {
                      month: "short",
                      day: "numeric",
                    });
                    
                    return (
                      <div
                        key={entry.id}
                        className="bg-white border border-[#D9D9CF] rounded-xl p-3.5 space-y-2 hover:shadow-sm transition-shadow relative"
                      >
                        <div className="flex items-center justify-between border-b border-[#F0F0EB] pb-1.5 text-[10px] font-mono text-[#9A9A8B]">
                          <span className="flex items-center gap-1">
                            <Calendar className="h-3 w-3" />
                            {formattedDate} • {findMood?.emoji} {findMood?.label}
                          </span>
                          <button
                            onClick={() => handleDelete(entry.id)}
                            className="text-[#9A9A8B] hover:text-[#E2725B] p-0.5 rounded hover:bg-[#FFEFEA] transition-colors cursor-pointer"
                            title="Delete Entry"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>

                        {/* Gratitude Items */}
                        {(entry.gratitude1 || entry.gratitude2 || entry.gratitude3) && (
                          <div className="space-y-0.5 text-xs text-[#4A4A3F] italic">
                            {entry.gratitude1 && <p>• {entry.gratitude1}</p>}
                            {entry.gratitude2 && <p>• {entry.gratitude2}</p>}
                            {entry.gratitude3 && <p>• {entry.gratitude3}</p>}
                          </div>
                        )}

                        {entry.reflection && (
                          <p className="text-xs text-[#4A4A3F] border-t border-dashed border-[#F0F0EB] pt-1.5 leading-relaxed font-sans mt-1">
                            {entry.reflection}
                          </p>
                        )}

                        {/* AI Reflect button */}
                        <div className="pt-2 border-t border-[#F0F0EB] flex justify-end">
                          <button
                            onClick={() => handleConsultAI(entry)}
                            className="text-[10px] uppercase tracking-wider font-bold text-[#8A9A5B] hover:text-[#624A2E] flex items-center gap-1 bg-[#8A9A5B]/10 hover:bg-[#8A9A5B]/20 px-2 py-1 rounded-lg transition-colors cursor-pointer"
                          >
                            <MessageSquareQuote className="h-3 w-3" />
                            <span>Ask Socratic Guide</span>
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

        </div>

        {/* Footer Credit */}
        <div className="bg-[#E9E9E0]/40 border-t border-[#D9D9CF] p-3 text-center text-[8px] font-sans font-bold uppercase tracking-widest text-[#9A9A8B]">
          🌿 journaling strengthens cortical resilience and calm awareness
        </div>
      </div>
    </div>
  );
}
