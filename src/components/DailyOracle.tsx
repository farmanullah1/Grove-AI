import React, { useState } from "react";
import { Sparkles, X, ChevronRight, MessageSquareQuote, Compass, RefreshCw, Layers } from "lucide-react";

interface DailyOracleProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectPrompt: (text: string) => void;
  soundEnabled: boolean;
  playChime: (vol: number) => void;
}

interface OracleCard {
  id: string;
  emoji: string;
  title: string;
  concept: string;
  allegory: string;
  contemplation: string;
  promptText: string;
}

const CARDS: OracleCard[] = [
  {
    id: "hollow-bamboo",
    emoji: "🎋",
    title: "The Hollow Bamboo",
    concept: "The Gift of Emptiness",
    allegory: "A ancient bamboo grows tall, resilient, and strong not by filling itself with rigid, heavy wood, but by remaining hollow from its very roots. It is its light emptiness that allows it to bend with the wildest mountain winds and spring back without snapping.",
    contemplation: "What rigid, heavy opinions or schedules are you holding onto that are blocking your flexibility? What can you empty from your mind today to find your natural resilience?",
    promptText: "Let's reflect on 'The Hollow Bamboo' metaphor today. I want to explore how letting go of rigid expectations and creating cognitive emptiness can help me handle my present stress. Ask me a Socratic question about what I can empty from my day."
  },
  {
    id: "quiet-pebble",
    emoji: "🪨",
    title: "The Quiet Pebble",
    concept: "Stillness in the Torrent",
    allegory: "A smooth pebble rests silently at the bed of a roaring mountain stream. Currents surge, storms break, and icy water rushes past in fury, yet the pebble remains settled, absorbing the cool depth of the stream without anxious struggle or friction.",
    contemplation: "Amidst the speeding water of today's tasks and digital notifications, where is your settled pebble of stillness lying? How can you sink beneath the surface noise?",
    promptText: "Guide me through a Socratic reflection inspired by 'The Quiet Pebble'. I want to explore how to maintain my inner center and still focus when my outer environment feels incredibly busy and rushed."
  },
  {
    id: "patient-oak",
    emoji: "🌳",
    title: "The Patient Oak",
    concept: "The Wisdom of Slow Rings",
    allegory: "An colossal oak tree does not rush to force growth or leaf out in a single night. Its journey is mapped in hidden, silent rings under its bark, weathered patiently by cold winters and scorched summers. It unfolds its truth strictly in quiet, micro-layers of time.",
    contemplation: "Are you rush-forcing a personal outcome or decision? Can you offer your growth the grace of slow rings of time? What if slow progress is your safest anchor?",
    promptText: "I pulled 'The Patient Oak' oracle card today. Let's discuss our obsession with fast results. Help me explore how I can practice radical patience with a current goal or struggle in my life."
  },
  {
    id: "mirror-lake",
    emoji: "🌊",
    title: "The Mirror Lake",
    concept: "Reflection in Calmness",
    allegory: "A wild mountain lake reflects nothing when whipped by wind. Trees, peaks, clouds, and stars are lost in the choppy torrent. But as soon as the wind settles, the lake recovers its crystal flat surface, and the entire cosmos is reflected clearly in its quiet depth.",
    contemplation: "When has your mind felt too choppy to make a clear decision or see a situation's beauty? What wind do you need to allow to pass so you can recover your flat, reflecting surface?",
    promptText: "I would love to explore the metaphor of 'The Mirror Lake'. Help me identify what 'winds' are currently whipping up choppy thoughts in my life, and guide me to calm them so I can see my core truths clearly."
  },
  {
    id: "rising-mist",
    emoji: "🌫️",
    title: "The Rising Mist",
    concept: "The Art of Non-Clinging",
    allegory: "A sweet morning mist rises from the river canyon at sunrise. It gently wraps the tall cedar crowns and hugs the granite cliffs, yet it leaves no stain, changes no form, and dissolves back into the blue sky without a shadow of struggle.",
    contemplation: "What temporary feeling or heavy mood is wrapping itself around your morning? Can you observe its shapes gently like mist, recognizing its transparency, and let it dissolve in its own time?",
    promptText: "Let us discuss 'The Rising Mist' metaphor. I have a lingering feeling or worry that is clouding my day. Guide me to observe it with Socratic distance without clinging to it or being consumed by it."
  },
  {
    id: "uncarved-stone",
    emoji: "⛰️",
    title: "The Uncarved Stone",
    concept: "The Simplicity of Being",
    allegory: "A rugged, uncarved stone sits quietly in the green moss of a hidden temple garden. It makes no attempt to perform, look polished, or justify its existence. Its edges are smoothed simply by passing rain, and its heart is warmed by the silent celestial sun.",
    contemplation: "If you completely stopped attempting to perform, optimize, or carve yourself to match others' expectations today, what simple, peaceful being would remain in your core?",
    promptText: "Help me explore the quiet depths of 'The Uncarved Stone' metaphor. I want to talk about the exhaustion of constant self-optimization and explore what it means to just exist, breathe, and find peace in my raw, imperfect state."
  }
];

export function DailyOracle({ isOpen, onClose, onSelectPrompt, soundEnabled, playChime }: DailyOracleProps) {
  const [selectedCard, setSelectedCard] = useState<OracleCard | null>(null);
  const [isRevealing, setIsRevealing] = useState(false);
  const [shuffleCount, setShuffleCount] = useState(0);

  if (!isOpen) return null;

  const handleDrawCard = () => {
    setIsRevealing(true);
    if (soundEnabled) {
      playChime(0.15);
    }
    
    // Simulate natural cozy shuffle & flip
    let count = 0;
    const interval = setInterval(() => {
      count++;
      if (count > 5) {
        clearInterval(interval);
        const randomCard = CARDS[Math.floor(Math.random() * CARDS.length)];
        setSelectedCard(randomCard);
        setIsRevealing(false);
        if (soundEnabled) {
          playChime(0.25);
        }
      } else {
        setShuffleCount((prev) => prev + 1);
      }
    }, 120);
  };

  const handleConsultGuide = () => {
    if (!selectedCard) return;
    onSelectPrompt(selectedCard.promptText);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-[#121210]/50 backdrop-blur-md z-50 flex items-center justify-center p-4 overflow-y-auto animate-fade-in animate-duration-300">
      <div className="absolute inset-0" onClick={onClose} />
      
      <div className="relative w-full max-w-md bg-[#F4F4EE] border border-[#D9D9CF] rounded-3xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
        
        {/* Header bar */}
        <div className="bg-[#E9E9E0] border-b border-[#D9D9CF] p-5 flex items-center justify-between sticky top-0 z-10">
          <div className="flex items-center gap-2">
            <Layers className="h-5 w-5 text-[#8A9A5B] animate-pulse" />
            <span className="font-serif font-bold text-[#4A4A3F] text-xs uppercase tracking-wider">
              Socratic Wisdom Cards
            </span>
          </div>
          <button
            onClick={onClose}
            className="text-xs font-bold text-[#9A9A8B] hover:text-[#4A4A3F] hover:bg-[#D9D9CF]/40 uppercase tracking-widest px-2.5 py-1.5 rounded-lg border border-[#D9D9CF] bg-white transition-all cursor-pointer"
          >
            Close Deck
          </button>
        </div>

        {/* Card stage info */}
        <div className="p-6 overflow-y-auto flex-1 flex flex-col items-center justify-center leading-relaxed">
          
          {!selectedCard ? (
            <div className="text-center space-y-5 py-6">
              <div className="w-20 h-28 bg-white border-2 border-dashed border-[#8A9A5B]/40 rounded-xl flex flex-col items-center justify-center mx-auto shadow-xs relative group hover:border-[#8A9A5B] transition-all duration-300">
                <Compass className="h-8 w-8 text-[#8A9A5B] animate-spin-slow" />
                <span className="text-[8px] font-bold text-[#9A9A8B] mt-1.5 font-mono">SACRED</span>
              </div>
              <div className="space-y-1.5">
                <h4 className="font-serif font-bold text-sm text-[#4A4A3F]">
                  Draw a Daily Reflection Allegory
                </h4>
                <p className="text-xs text-[#9A9A8B] max-w-xs mx-auto">
                  Pull a stylized card containing natural Socratic metaphors and contemplation questions designed to trigger quiet focus.
                </p>
              </div>
              <button
                onClick={handleDrawCard}
                className="px-6 py-2.5 rounded-xl bg-[#8A9A5B] hover:bg-[#78884F] text-white font-bold text-xs uppercase tracking-widest border-b-2 border-[#708048] shadow-sm hover:shadow-md transition-all cursor-pointer"
              >
                🌾 DRAW WISDOM CARD
              </button>
            </div>
          ) : (
            <div className="w-full space-y-6">
              
              {/* Actual Revealable Card Body */}
              <div 
                className={`bg-white border-2 border-[#C9C9BF] rounded-2xl p-5 shadow-xs relative overflow-hidden transition-all duration-500 transform ${
                  isRevealing ? "scale-95 rotate-1 bg-stone-50" : "scale-100 rotate-0"
                }`}
              >
                {/* Decorative border inset */}
                <div className="absolute inset-2 border border-[#8A9A5B]/15 pointer-events-none rounded-xl" />

                {isRevealing ? (
                  <div className="h-64 flex flex-col items-center justify-center text-[#9A9A8B] py-12">
                    <RefreshCw className="h-8 w-8 animate-spin text-[#8A9A5B]" />
                    <p className="text-[10px] font-mono tracking-widest uppercase font-bold mt-3">Shuffling Deck {shuffleCount}</p>
                  </div>
                ) : (
                  <div className="space-y-4 relative z-10">
                    {/* Symbol & Title headers */}
                    <div className="flex items-center gap-3 border-b border-[#F0F0EB] pb-3">
                      <span className="text-3xl select-none" role="img">{selectedCard.emoji}</span>
                      <div>
                        <span className="text-[9px] font-mono tracking-widest font-bold uppercase text-[#8A9A5B]">
                          {selectedCard.concept}
                        </span>
                        <h3 className="font-serif font-bold text-base text-[#4A4A3F] tracking-tight">
                          {selectedCard.title}
                        </h3>
                      </div>
                    </div>

                    {/* Metaphor Narrative */}
                    <div className="space-y-1 bg-[#FBFBFA]/80 p-3 rounded-lg border border-[#D9D9CF]/30">
                      <span className="text-[9px] font-bold text-[#9A9A8B] uppercase tracking-widest font-mono block">The Natural Allegory:</span>
                      <p className="text-xs text-[#4A4A3F] leading-relaxed italic">
                        "{selectedCard.allegory}"
                      </p>
                    </div>

                    {/* Inner Meditation Reflection question */}
                    <div className="space-y-1 pt-1">
                      <span className="text-[9px] font-bold text-[#E2725B] uppercase tracking-widest font-mono block">Quiet Contemplation:</span>
                      <p className="text-xs font-semibold text-[#4A4A3F] leading-relaxed">
                        {selectedCard.contemplation}
                      </p>
                    </div>
                  </div>
                )}
              </div>

              {/* Action operations */}
              {!isRevealing && (
                <div className="flex flex-col gap-2">
                  <button
                    onClick={handleConsultGuide}
                    className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-[#8A9A5B] hover:bg-[#78884F] text-white font-bold text-xs uppercase tracking-wider border-b-2 border-[#708048] transition-all cursor-pointer shadow-xs hover:shadow-md"
                  >
                    <MessageSquareQuote className="h-4 w-4 text-amber-100" />
                    <span>Engage Socratic Guide Dialogue</span>
                  </button>

                  <button
                    onClick={handleDrawCard}
                    className="w-full flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-bold uppercase tracking-wider text-[#9A9A8B] hover:text-[#4A4A3F] hover:bg-[#E9E9E0]/40 transition-colors cursor-pointer"
                  >
                    <RefreshCw className="h-3 w-3" />
                    <span>Draw Another Card</span>
                  </button>
                </div>
              )}

            </div>
          )}

        </div>

        {/* Footer Credit */}
        <div className="bg-[#E9E9E0]/50 border-t border-[#D9D9CF] p-3 text-center text-[8px] font-bold uppercase tracking-widest text-[#9A9A8B]">
          🌸 cards are seed points of present observation & focus
        </div>
      </div>
    </div>
  );
}
