import React, { useState } from "react";
import { AssistantPersona } from "../types";
import { Sparkles, X, Check, Save } from "lucide-react";
import * as Icons from "lucide-react";

interface CustomPersonaModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (persona: AssistantPersona) => void;
}

const SELECTABLE_ICONS = [
  "Sparkles",
  "Code2",
  "PenTool",
  "GraduationCap",
  "HeartHandshake",
  "Leaf",
  "Smile",
  "Compass",
  "Sun",
  "Heart",
  "Anchor",
  "Coffee",
  "Music"
];

export function CustomPersonaModal({ isOpen, onClose, onSave }: CustomPersonaModalProps) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [iconName, setIconName] = useState("Sparkles");
  const [systemInstruction, setSystemInstruction] = useState("");
  const [initialGreeting, setInitialGreeting] = useState("");

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      alert("Please give a serene name to your guide.");
      return;
    }
    if (!description.trim()) {
      alert("Please offer a brief sub-description so they understand the guide's energy template.");
      return;
    }
    if (!systemInstruction.trim()) {
      alert("Please write the core behavioral directions (system instructions) of the guide.");
      return;
    }
    if (!initialGreeting.trim()) {
      alert("Please draft an inviting custom starting greetings query!");
      return;
    }

    const newPersona: AssistantPersona = {
      id: "custom-" + crypto.randomUUID().slice(0, 8),
      name: name.trim(),
      description: description.trim(),
      iconName,
      systemInstruction: systemInstruction.trim(),
      initialGreeting: initialGreeting.trim(),
    };

    onSave(newPersona);
    onClose();

    // Reset Form
    setName("");
    setDescription("");
    setIconName("Sparkles");
    setSystemInstruction("");
    setInitialGreeting("");
  };

  return (
    <div className="fixed inset-0 bg-[#121210]/50 backdrop-blur-md z-50 flex items-center justify-center p-4 overflow-y-auto animate-fade-in">
      <div className="absolute inset-0" onClick={onClose} />
      
      <div className="relative w-full max-w-lg bg-[#F5F5F0] border border-[#D9D9CF] rounded-3xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
        {/* Header bar */}
        <div className="bg-[#E9E9E0] border-b border-[#D9D9CF] p-5 flex items-center justify-between sticky top-0 z-10">
          <div className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-[#8A9A5B] animate-pulse" />
            <span className="font-serif font-bold text-[#4A4A3F] text-sm uppercase tracking-wider">
              Forge Custom Guide Persona
            </span>
          </div>
          <button
            onClick={onClose}
            className="text-[#9A9A8B] hover:text-[#4A4A3F] p-1.5 rounded-lg hover:bg-stone-200 transition-colors cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Content Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4 overflow-y-auto flex-1 leading-relaxed">
          <p className="text-[11px] text-[#9A9A8B] leading-relaxed">
            Specify cognitive bounds, vocabulary palettes, and behavioral modes. Create customized AI teachers, cozy friends, or technical therapists.
          </p>

          {/* Guide Name */}
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-[#9A9A8B] uppercase tracking-wider block pl-1">
              Guide Name:
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Zen Tea Master, Stoic Pilot, Botanical Sage"
              className="w-full bg-white border border-[#D9D9CF] rounded-xl px-3 py-2 text-xs focus:outline-hidden text-[#4A4A3F] focus:border-[#8A9A5B] font-bold"
            />
          </div>

          {/* Guide description tagline */}
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-[#9A9A8B] uppercase tracking-wider block pl-1">
              Short Description / Sub-title Tagline:
            </label>
            <input
              type="text"
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="e.g. A slow-paced listener sharing herbal philosophy and quiet guidance."
              className="w-full bg-white border border-[#D9D9CF] rounded-xl px-3 py-2 text-xs focus:outline-hidden text-[#4A4A3F] focus:border-[#8A9A5B]"
            />
          </div>

          {/* Icon Chooser */}
          <div className="space-y-1.5">
            <label className="text-[10px] font-bold text-[#9A9A8B] uppercase tracking-wider block pl-1">
              Choose Avatar Symbol:
            </label>
            <div className="grid grid-cols-6 sm:grid-cols-7 gap-2">
              {SELECTABLE_ICONS.map((icon) => {
                const IconComp = (Icons as any)[icon] || Sparkles;
                const isSelected = iconName === icon;
                return (
                  <button
                    key={icon}
                    type="button"
                    onClick={() => setIconName(icon)}
                    className={`p-2.5 rounded-xl border flex items-center justify-center transition-all duration-200 cursor-pointer ${
                      isSelected
                        ? "bg-[#8A9A5B] text-white border-[#708048] scale-110 shadow-xs"
                        : "bg-white text-[#9A9A8B] border-[#D9D9CF] hover:bg-stone-100"
                    }`}
                    title={icon}
                  >
                    <IconComp className="h-4 w-4" />
                  </button>
                );
              })}
            </div>
          </div>

          {/* System Instructions */}
          <div className="space-y-1">
            <div className="flex justify-between items-center pl-1">
              <label className="text-[10px] font-bold text-[#9A9A8B] uppercase tracking-wider">
                Behavioral Instructions (System Directive):
              </label>
              <span className="text-[9px] text-[#A9A9A1] italic">Controls tone & persona limits</span>
            </div>
            <textarea
              rows={4}
              required
              value={systemInstruction}
              onChange={(e) => setSystemInstruction(e.target.value)}
              placeholder="e.g. You are a peaceful Zen Tea Master. You speak with quiet humility, reference natural elements, and structure your responses cleanly. Avoid verbose answers. Always focus on serenity and present breathing..."
              className="w-full bg-white border border-[#D9D9CF] rounded-xl p-3 text-xs focus:outline-hidden text-[#4A4A3F] focus:border-[#8A9A5B] font-mono resize-none leading-relaxed"
            />
          </div>

          {/* Initial Greeting */}
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-[#9A9A8B] uppercase tracking-wider block pl-1">
              First Greeting message:
            </label>
            <textarea
              rows={3}
              required
              value={initialGreeting}
              onChange={(e) => setInitialGreeting(e.target.value)}
              placeholder="e.g. Salutations, traveler in search of stillness. Welcome. Pour yourself a hot cup of warm visual space, and let's unravel thoughts cleanly together."
              className="w-full bg-white border border-[#D9D9CF] rounded-xl p-3 text-xs focus:outline-hidden text-[#4A4A3F] focus:border-[#8A9A5B] resize-none leading-relaxed"
            />
          </div>

          <button
            type="submit"
            className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-[#8A9A5B] hover:bg-[#78884F] text-white font-bold text-xs uppercase tracking-wider border-b-2 border-[#708048] shadow-sm hover:shadow-md transition-all cursor-pointer mt-2"
          >
            <Save className="h-4 w-4" />
            <span>Harmonize & Save Guide</span>
          </button>
        </form>

        {/* Footer info ribbon */}
        <div className="bg-[#E9E9E0]/50 border-t border-[#D9D9CF] p-3 text-center text-[8px] font-bold uppercase tracking-widest text-[#9A9A8B]">
          🌳 dynamically stored locally in browser sandbox memory
        </div>
      </div>
    </div>
  );
}
