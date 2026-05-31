import React, { useState, useEffect, useRef } from "react";
import { Play, Pause, RefreshCw, Sparkles, Wind, HelpCircle, Volume2, VolumeX } from "lucide-react";
import { startBreathingHum, setBreathingHumVolume, stopBreathingHum, playWaterDropSound } from "../utils/audioSynth";

interface BreathingWidgetProps {
  isOpen: boolean;
  onClose: () => void;
}

type BreathPhase = "idle" | "inhale" | "holdIn" | "exhale" | "holdOut";

const TECHNIQUES = [
  { id: "box", name: "Box Breathing", desc: "For instant focus & stress relief", cycle: [4, 4, 4, 4] },
  { id: "calm", name: "Coherent Flow", desc: "For slow nerve-system calming", cycle: [5, 0, 5, 0] },
  { id: "relax", name: "4-7-8 Calm Circle", desc: "For deep sleep & high anxiety relief", cycle: [4, 7, 8, 0] }
];

export function BreathingWidget({ isOpen, onClose }: BreathingWidgetProps) {
  const [selectedTech, setSelectedTech] = useState(TECHNIQUES[0]);
  const [phase, setPhase] = useState<BreathPhase>("idle");
  const [timeLeft, setTimeLeft] = useState(0);
  const [isActive, setIsActive] = useState(false);
  const [totalCycles, setTotalCycles] = useState(0);
  const [soundEnabled, setSoundEnabled] = useState(true);

  const phaseTimerRef = useRef<NodeJS.Timeout | null>(null);
  const phaseIndexRef = useRef(0); // 0 = Inhale, 1 = Hold In, 2 = Exhale, 3 = Hold Out
  const progressIntervalRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    // Cleanup audio on close or unmount
    return () => {
      stopBreathingHum();
      if (phaseTimerRef.current) clearInterval(phaseTimerRef.current);
      if (progressIntervalRef.current) clearInterval(progressIntervalRef.current);
    };
  }, []);

  const startSession = () => {
    setIsActive(true);
    setTotalCycles(0);
    triggerNextPhase("inhale", selectedTech.cycle[0]);
    if (soundEnabled) {
      startBreathingHum();
      setBreathingHumVolume(0.1);
    }
  };

  const stopSession = () => {
    setIsActive(false);
    setPhase("idle");
    setTimeLeft(0);
    stopBreathingHum();
    if (phaseTimerRef.current) clearInterval(phaseTimerRef.current);
    if (progressIntervalRef.current) clearInterval(progressIntervalRef.current);
  };

  const triggerNextPhase = (currentPhase: BreathPhase, duration: number) => {
    setPhase(currentPhase);
    setTimeLeft(duration);

    if (phaseTimerRef.current) clearInterval(phaseTimerRef.current);
    if (progressIntervalRef.current) clearInterval(progressIntervalRef.current);

    if (duration === 0) {
      // Skip phases with 0 duration (like Holds in Coherent Breathing)
      advanceCycle();
      return;
    }

    // Sound chime triggers at beginning of inhale/exhale
    if (soundEnabled) {
      if (currentPhase === "inhale" || currentPhase === "exhale") {
        playWaterDropSound(0.2);
      }
    }

    let remaining = duration;
    progressIntervalRef.current = setInterval(() => {
      remaining -= 1;
      setTimeLeft(remaining);

      // Handle audio feedback synth wave adjustment
      if (soundEnabled) {
        if (currentPhase === "inhale") {
          // Increase volume and oscillator rate as inhale proceeds
          const progress = 1 - (remaining / duration);
          setBreathingHumVolume(progress);
        } else if (currentPhase === "exhale") {
          // Decrease volume as exhale proceeds
          const progress = remaining / duration;
          setBreathingHumVolume(progress);
        } else if (currentPhase === "holdIn") {
          setBreathingHumVolume(1.0);
        } else {
          setBreathingHumVolume(0.01);
        }
      }

      if (remaining <= 0) {
        clearInterval(progressIntervalRef.current!);
        advanceCycle();
      }
    }, 1000);
  };

  const advanceCycle = () => {
    const cycleMap = selectedTech.cycle;
    
    const incrementCycles = () => {
      setTotalCycles(prev => {
        const next = prev + 1;
        const saved = parseInt(localStorage.getItem("grove_total_breaths_saved") || "0", 10);
        localStorage.setItem("grove_total_breaths_saved", String(saved + 1));
        return next;
      });
    };

    if (phase === "inhale") {
      if (cycleMap[1] > 0) {
        triggerNextPhase("holdIn", cycleMap[1]);
      } else {
        triggerNextPhase("exhale", cycleMap[2]);
      }
    } else if (phase === "holdIn") {
      triggerNextPhase("exhale", cycleMap[2]);
    } else if (phase === "exhale") {
      if (cycleMap[3] > 0) {
        triggerNextPhase("holdOut", cycleMap[3]);
      } else {
        incrementCycles();
        triggerNextPhase("inhale", cycleMap[0]);
      }
    } else if (phase === "holdOut") {
      incrementCycles();
      triggerNextPhase("inhale", cycleMap[0]);
    }
  };

  const getPhaseSpecs = () => {
    switch (phase) {
      case "inhale":
        return { text: "Breathe In", color: "bg-[#8A9A5B] border-[#9AAB6C]", size: "scale-140 opacity-100" };
      case "holdIn":
        return { text: "Hold Breath", color: "bg-amber-600/80 border-amber-500", size: "scale-140 opacity-80" };
      case "exhale":
        return { text: "Gentle Out", color: "bg-[#624A2E] border-[#4A4A3F]", size: "scale-90 opacity-100" };
      case "holdOut":
        return { text: "Rest Hold", color: "bg-[#A9A9A1] border-[#C9C9BF]", size: "scale-90 opacity-70" };
      case "idle":
      default:
        return { text: "Begin Focus", color: "bg-[#D9D9CF] border-[#B9B9AF]", size: "scale-100 opacity-80" };
    }
  };

  const specs = getPhaseSpecs();

  return (
    <div
      className={`fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-50 w-[92vw] max-w-sm bg-white border border-[#D9D9CF] rounded-3xl p-6 shadow-2xl transition-all duration-300 transform ${
        isOpen ? "scale-100 opacity-100 pointer-events-auto" : "scale-95 opacity-0 pointer-events-none"
      }`}
    >
      <div className="flex items-center justify-between border-b border-[#F0F0EB] pb-3 mb-4">
        <div className="flex items-center gap-2">
          <Wind className="h-5 w-5 text-[#8A9A5B] animate-spin-slow" />
          <h2 className="text-sm font-serif font-bold text-[#4A4A3F] uppercase tracking-wider">
            Mindful Breath Studio
          </h2>
        </div>
        <button
          onClick={() => {
            stopSession();
            onClose();
          }}
          className="text-xs font-bold text-[#9A9A8B] hover:text-[#4A4A3F] uppercase tracking-wider px-2 py-1 rounded bg-[#FBFBFA] hover:bg-[#EAEAE0] transition-colors border-b border-[#D9D9CF] cursor-pointer"
        >
          Close
        </button>
      </div>

      <p className="text-[11px] text-[#9A9A8B] leading-relaxed mb-4 font-sans text-center">
        Unplug from noise. Align your attention with an organic breathing flow.
      </p>

      {/* Preset pick selector */}
      {!isActive && (
        <div className="space-y-2 mb-6">
          <label className="text-[9px] font-bold text-[#9A9A8B] uppercase tracking-widest pl-1 block">
            Select Breath Pattern
          </label>
          <div className="grid grid-cols-1 gap-1.5">
            {TECHNIQUES.map((tech) => (
              <button
                key={tech.id}
                onClick={() => setSelectedTech(tech)}
                className={`w-full text-left p-2.5 rounded-xl border transition-all duration-200 cursor-pointer ${
                  selectedTech.id === tech.id
                    ? "bg-[#FFEFEA]/40 border-[#E2725B] text-[#4A4A3F]"
                    : "bg-[#FBFBFA] border-[#D9D9CF]/70 text-[#9A9A8B] hover:bg-[#E9E9E0]/20"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#4A4A3F]">{tech.name}</span>
                  <span className="text-[9px] font-mono font-semibold bg-white border border-[#D9D9CF] px-1.5 py-0.5 rounded text-[#9A9A8B]">
                    {tech.cycle.filter(n => n > 0).join("-")}s
                  </span>
                </div>
                <p className="text-[10px] text-[#9A9A8B] mt-0.5">{tech.desc}</p>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Synchronized Sound Switcher info */}
      <div className="flex justify-between items-center bg-[#FBFBFA] border border-[#D9D9CF]/60 rounded-xl px-3 py-2 mb-6">
        <span className="text-[10px] uppercase font-bold text-[#9A9A8B] tracking-wider">
          Acoustic Resonance Hum
        </span>
        <button
          onClick={() => {
            const next = !soundEnabled;
            setSoundEnabled(next);
            if (isActive) {
              if (next) {
                startBreathingHum();
                setBreathingHumVolume(0.5);
              } else {
                stopBreathingHum();
              }
            }
          }}
          className="p-1.5 rounded-lg border border-[#D9D9CF] bg-white text-[#4A4A3F] hover:bg-[#E9E9E0] transition-all cursor-pointer"
          title={soundEnabled ? "Disable Breath Sound Hum" : "Enable Breath Sound Hum"}
        >
          {soundEnabled ? <Volume2 className="h-4 w-4 text-[#8A9A5B]" /> : <VolumeX className="h-4 w-4 text-[#E2725B]" />}
        </button>
      </div>

      {/* Central Visual swelling circle container */}
      <div className="h-44 flex flex-col items-center justify-center relative mb-6">
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="relative w-28 h-28 flex items-center justify-center">
            {/* Ambient outer glowing background indicator */}
            <div
              className={`absolute inset-0 rounded-full blur-xl opacity-30 transition-all duration-[1000ms] ${
                phase === "inhale" ? "bg-[#8A9A5B]" : phase === "holdIn" ? "bg-amber-500" : phase === "exhale" ? "bg-[#624A2E]" : "bg-transparent"
              } ${isActive ? "scale-150 animate-pulse" : "scale-100"}`}
            />

            {/* Core swelling breathing node shape */}
            <div
              id="breathing-circle-node"
              className={`w-24 h-24 rounded-full border-4 text-white font-bold flex flex-col items-center justify-center shadow-lg transition-transform duration-[1000ms] ease-in-out ${specs.color} ${specs.size}`}
            >
              <span className="text-xs uppercase tracking-widest leading-none font-serif select-none mt-1">
                {specs.text}
              </span>
              {timeLeft > 0 && (
                <span className="text-xl font-mono block mt-1 select-none leading-none">
                  {timeLeft}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Control Actions bar */}
      <div className="flex flex-col gap-2">
        {!isActive ? (
          <button
            onClick={startSession}
            className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-[#8A9A5B] hover:bg-[#78884F] text-white border-b-2 border-[#708048] shadow-sm hover:shadow-md transition-all font-bold text-xs uppercase tracking-wider cursor-pointer"
          >
            <Play className="h-4 w-4" />
            <span>Inhale Deeply (Start)</span>
          </button>
        ) : (
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={stopSession}
              className="flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-[#E2725B] hover:bg-[#C75C46] text-white font-bold text-xs uppercase tracking-wider border-b-2 border-[#BD4E38] transition-all cursor-pointer"
            >
              <Pause className="h-3.5 w-3.5" />
              <span>Reset</span>
            </button>
            <div className="flex items-center justify-center bg-stone-100 border border-stone-200 text-[#4A4A3F] rounded-xl text-[10px] font-mono tracking-wider font-semibold">
              CYCLES: {totalCycles}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
