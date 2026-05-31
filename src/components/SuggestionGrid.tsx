import { SuggestionPrompt } from "../types";
import { ArrowRight, HelpCircle } from "lucide-react";

interface SuggestionGridProps {
  suggestions: SuggestionPrompt[];
  onClickSuggestion: (text: string) => void;
  disabled?: boolean;
}

export function SuggestionGrid({
  suggestions,
  onClickSuggestion,
  disabled = false,
}: SuggestionGridProps) {
  return (
    <div className="w-full max-w-2xl mx-auto px-4 py-6">
      <div className="flex items-center gap-2 mb-3">
        <HelpCircle className="h-4 w-4 text-[#8A9A5B] animate-pulse" />
        <h3 className="text-[10px] font-bold text-[#9A9A8B] uppercase tracking-widest font-sans">
          Curated Reflections / Suggestion Prompts:
        </h3>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {suggestions.map((s) => (
          <button
            key={s.id}
            id={`suggestion-${s.id}`}
            onClick={() => onClickSuggestion(s.promptText)}
            disabled={disabled}
            className="group flex items-start justify-between gap-3 p-3.5 rounded-2xl border border-[#D9D9CF] bg-white hover:bg-[#E9E9E0]/40 text-left transition-all duration-300 shadow-xs cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed hover:-translate-y-0.5"
          >
            <span className="text-xs font-semibold uppercase tracking-wider text-[#4A4A3F] leading-relaxed">
              {s.label}
            </span>
            <ArrowRight className="h-4 w-4 text-[#B9B9AF] group-hover:text-[#4A4A3F] group-hover:translate-x-0.5 transition-all self-center shrink-0" />
          </button>
        ))}
      </div>
    </div>
  );
}
