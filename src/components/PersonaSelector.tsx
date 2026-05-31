import { AssistantPersona } from "../types";
import * as Icons from "lucide-react";
import { PlusCircle, Trash2 } from "lucide-react";

interface PersonaSelectorProps {
  personas: AssistantPersona[];
  selectedId: string;
  onSelectPersona: (persona: AssistantPersona) => void;
  disabled?: boolean;
  onAddPersonaClick: () => void;
  onDeleteCustomPersona: (id: string) => void;
}

const BUILT_IN_IDS = ["general", "coder", "writer", "socratic", "companion"];

export function PersonaSelector({
  personas,
  selectedId,
  onSelectPersona,
  disabled = false,
  onAddPersonaClick,
  onDeleteCustomPersona,
}: PersonaSelectorProps) {
  return (
    <div className="w-full border-b border-[#D9D9CF]/80 bg-[#E9E9E0]/70 backdrop-blur-md px-4 py-3.5">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-2">
          <p className="text-[10px] font-bold text-[#9A9A8B] uppercase tracking-widest font-sans">
            Select Chatbot Persona
          </p>
          <span className="text-[9px] font-bold text-[#8A9A5B] font-mono tracking-wider">
            {personas.length} Guides Available
          </span>
        </div>
        
        <div className="flex gap-2 overflow-x-auto pb-1.5 scrollbar-thin items-center">
          {personas.map((persona) => {
            const isSelected = persona.id === selectedId;
            const isCustom = !BUILT_IN_IDS.includes(persona.id);
            // Get Lucide dynamic icon component or default to Sparkles
            const IconComponent = (Icons as any)[persona.iconName] || Icons.Sparkles;

            return (
              <div
                key={persona.id}
                className="relative group shrink-0"
              >
                <button
                  id={`persona-btn-${persona.id}`}
                  onClick={() => onSelectPersona(persona)}
                  disabled={disabled}
                  className={`flex items-center gap-2 pr-10 pl-4 py-2 rounded-xl text-xs font-semibold uppercase tracking-wider transition-all duration-300 whitespace-nowrap border-b-2 cursor-pointer select-none text-left hover:-translate-y-0.5 active:translate-y-0 active:border-b-0 ${
                    isSelected
                      ? "bg-[#8A9A5B] text-white border-[#708048] shadow-md shadow-[#8A9A5B]/15"
                      : "bg-[#FBFBFA] text-[#4A4A3F] border border-[#D9D9CF] hover:bg-white hover:text-slate-950 hover:shadow-sm"
                  } ${disabled ? "opacity-60 cursor-not-allowed pointer-events-none" : ""}`}
                >
                  <IconComponent className={`h-3.5 w-3.5 ${isSelected ? "text-amber-100 animate-pulse" : "text-[#9A9A8B]"}`} />
                  <span>{persona.name}</span>
                </button>

                {/* Hover Delete Button for Custom Personas */}
                {isCustom && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onDeleteCustomPersona(persona.id);
                    }}
                    className="absolute right-2 top-1.5 p-1 rounded-md text-[#B9B9AF] hover:text-[#E2725B] hover:bg-[#FFEFEA] transition-colors cursor-pointer"
                    title="Remove custom guide"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            );
          })}

          {/* Plus creator button */}
          <button
            type="button"
            onClick={onAddPersonaClick}
            disabled={disabled}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-dashed border-[#8A9A5B] hover:border-solid hover:bg-[#FFEFEA]/20 transition-all text-xs font-bold uppercase tracking-wider text-[#8A9A5B] cursor-pointer select-none shrink-0"
            title="Create your own chatbot guide persona"
          >
            <PlusCircle className="h-4 w-4" />
            <span>Custom Guide</span>
          </button>
        </div>
      </div>
    </div>
  );
}
