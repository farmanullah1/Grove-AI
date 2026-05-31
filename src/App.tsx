import React, { useState, useEffect } from "react";
import { Message, AssistantPersona } from "./types";
import { ASSISTANT_PERSONAS, SUGGESTIONS } from "./presets";
import { PersonaSelector } from "./components/PersonaSelector";
import { ChatMessages } from "./components/ChatMessages";
import { ChatInput } from "./components/ChatInput";
import { Sparkles, Bot, HelpCircle, AlertCircle, Info, Eye, EyeOff, Download, ChevronDown, Wifi, WifiOff, Globe, Cpu, Settings, Sliders, Type, SlidersHorizontal, Wind, Check, Volume2, VolumeX, Heart, BookOpen, Trash2 } from "lucide-react";
import { generateLocalResponse } from "./utils/localAi";
import { BreathingWidget } from "./components/BreathingWidget";
import { playClickSound, playChimeSound, playWaterDropSound, startAmbientSoundscape, stopAmbientSoundscape, updateAmbientVolume, startSolfeggioTone, stopSolfeggioTone, updateSolfeggioVolume } from "./utils/audioSynth";
import { GratitudeJournal } from "./components/GratitudeJournal";
import { CustomPersonaModal } from "./components/CustomPersonaModal";
import { DailyOracle } from "./components/DailyOracle";

export default function App() {
  const [customPersonas, setCustomPersonas] = useState<AssistantPersona[]>(() => {
    const saved = localStorage.getItem("grove_custom_personas");
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error("Could not parse custom personas", e);
      }
    }
    return [];
  });

  const allPersonas = [...ASSISTANT_PERSONAS, ...customPersonas];

  const [selectedPersona, setSelectedPersona] = useState<AssistantPersona>(
    () => allPersonas[0]
  );
  const [messages, setMessages] = useState<Message[]>([]);
  const [drafts, setDrafts] = useState<Record<string, string>>(() => {
    const items: Record<string, string> = {};
    const saved = localStorage.getItem("grove_custom_personas");
    let parsed: AssistantPersona[] = [];
    if (saved) {
      try { parsed = JSON.parse(saved); } catch (e){}
    }
    [...ASSISTANT_PERSONAS, ...parsed].forEach((p) => {
      items[p.id] = localStorage.getItem(`gemini_draft_${p.id}`) || "";
    });
    return items;
  });

  const input = drafts[selectedPersona.id] || "";

  const setInput = (val: string | ((prev: string) => string)) => {
    if (soundEnabled) {
      playClickSound(0.06); // Sweet mechanical soft-key click on draft update
    }
    setDrafts((prev) => {
      const currentVal = prev[selectedPersona.id] || "";
      const newVal = typeof val === "function" ? val(currentVal) : val;
      const updated = { ...prev, [selectedPersona.id]: newVal };
      if (newVal) {
        localStorage.setItem(`gemini_draft_${selectedPersona.id}`, newVal);
      } else {
        localStorage.removeItem(`gemini_draft_${selectedPersona.id}`);
      }
      return updated;
    });
  };
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [isReadingMode, setIsReadingMode] = useState<boolean>(false);
  const [isExportOpen, setIsExportOpen] = useState<boolean>(false);

  // Zen Customization options & states
  const [textSize, setTextSize] = useState<"xs" | "sm" | "md" | "lg" | "xl">(() => {
    return (localStorage.getItem("grove_text_size") as any) || "sm";
  });
  const [backgroundStyle, setBackgroundStyle] = useState<"chill" | "slow" | "pulse" | "solid">(() => {
    return (localStorage.getItem("grove_bg_style") as any) || "chill";
  });
  const [soundEnabled, setSoundEnabled] = useState<boolean>(() => {
    const saved = localStorage.getItem("grove_sound_enabled");
    return saved !== "false";
  });
  const [voiceSpeed, setVoiceSpeed] = useState<number>(() => {
    return parseFloat(localStorage.getItem("grove_voice_speed") || "1.0");
  });
  const [voicePitch, setVoicePitch] = useState<number>(() => {
    return parseFloat(localStorage.getItem("grove_voice_pitch") || "1.0");
  });
  const [voiceVolume, setVoiceVolume] = useState<number>(() => {
    return parseFloat(localStorage.getItem("grove_voice_volume") || "1.0");
  });

  const [ambientSound, setAmbientSound] = useState<"crickets" | "rain" | "waves" | "off">(
    () => (localStorage.getItem("grove_ambient_sound") as any) || "off"
  );
  const [ambientVol, setAmbientVol] = useState<number>(() => {
    return parseFloat(localStorage.getItem("grove_ambient_vol") || "0.4");
  });

  const [cumulativeBreaths, setCumulativeBreaths] = useState<number>(0);

  const [isZenStudioOpen, setIsZenStudioOpen] = useState<boolean>(false);
  const [isBreathingOpen, setIsBreathingOpen] = useState<boolean>(false);
  
  const [isGratitudeOpen, setIsGratitudeOpen] = useState<boolean>(false);
  const [isCustomPersonaOpen, setIsCustomPersonaOpen] = useState<boolean>(false);
  const [isOracleOpen, setIsOracleOpen] = useState<boolean>(false);
  const [isMindHubOpen, setIsMindHubOpen] = useState<boolean>(false);

  // Solfeggio Auditory Tune Resonance States
  const [solfeggioFreq, setSolfeggioFreq] = useState<number | "off">(() => {
    const saved = localStorage.getItem("grove_solfeggio_freq");
    if (saved === "off" || saved === null) return "off";
    return parseInt(saved, 10) || "off";
  });
  const [solfeggioStyle, setSolfeggioStyle] = useState<"sine" | "triangle" | "sine-lfo">(() => {
    return (localStorage.getItem("grove_solfeggio_style") as any) || "sine-lfo";
  });
  const [solfeggioVol, setSolfeggioVol] = useState<number>(() => {
    return parseFloat(localStorage.getItem("grove_solfeggio_vol") || "0.3");
  });

  const handleSaveCustomPersona = (newPersona: AssistantPersona) => {
    const updated = [...customPersonas, newPersona];
    setCustomPersonas(updated);
    localStorage.setItem("grove_custom_personas", JSON.stringify(updated));
    setSelectedPersona(newPersona); // Auto toggle to the newly created guide
    if (soundEnabled) {
      playChimeSound(0.2);
    }
  };

  const handleDeleteCustomPersona = (id: string) => {
    if (window.confirm("Are you sure you want to permanently dismiss this custom guide? All associated chat thread memories will be initialized.")) {
      const updated = customPersonas.filter((p) => p.id !== id);
      setCustomPersonas(updated);
      localStorage.setItem("grove_custom_personas", JSON.stringify(updated));
      
      if (selectedPersona.id === id) {
        setSelectedPersona(ASSISTANT_PERSONAS[0]);
      }
      
      localStorage.removeItem(`gemini_chat_${id}`);
      localStorage.removeItem(`gemini_draft_${id}`);
    }
  };

  // Sync state modifications to local storages
  useEffect(() => {
    localStorage.setItem("grove_text_size", textSize);
  }, [textSize]);

  useEffect(() => {
    localStorage.setItem("grove_ambient_sound", ambientSound);
  }, [ambientSound]);

  useEffect(() => {
    localStorage.setItem("grove_ambient_vol", String(ambientVol));
  }, [ambientVol]);

  useEffect(() => {
    if (isZenStudioOpen) {
      const saved = parseInt(localStorage.getItem("grove_total_breaths_saved") || "0", 10);
      setCumulativeBreaths(saved);
    }
  }, [isZenStudioOpen, isBreathingOpen]);

  // Synchronize continuous ambient natural soundscapes dynamically
  useEffect(() => {
    if (soundEnabled && ambientSound !== "off") {
      startAmbientSoundscape(ambientSound, ambientVol);
    } else {
      stopAmbientSoundscape();
    }
    return () => {
      stopAmbientSoundscape();
    };
  }, [ambientSound, soundEnabled]);

  useEffect(() => {
    updateAmbientVolume(ambientVol);
  }, [ambientVol]);

  useEffect(() => {
    localStorage.setItem("grove_solfeggio_freq", String(solfeggioFreq));
  }, [solfeggioFreq]);

  useEffect(() => {
    localStorage.setItem("grove_solfeggio_style", solfeggioStyle);
  }, [solfeggioStyle]);

  useEffect(() => {
    localStorage.setItem("grove_solfeggio_vol", String(solfeggioVol));
  }, [solfeggioVol]);

  // Synchronize continuous Solfeggio sound generator
  useEffect(() => {
    if (soundEnabled && solfeggioFreq !== "off") {
      startSolfeggioTone(Number(solfeggioFreq), solfeggioStyle, solfeggioVol);
    } else {
      stopSolfeggioTone();
    }
    return () => {
      stopSolfeggioTone();
    };
  }, [solfeggioFreq, solfeggioStyle, soundEnabled]);

  useEffect(() => {
    updateSolfeggioVolume(solfeggioVol);
  }, [solfeggioVol]);

  useEffect(() => {
    localStorage.setItem("grove_bg_style", backgroundStyle);
  }, [backgroundStyle]);

  useEffect(() => {
    localStorage.setItem("grove_sound_enabled", String(soundEnabled));
  }, [soundEnabled]);

  useEffect(() => {
    localStorage.setItem("grove_voice_speed", String(voiceSpeed));
  }, [voiceSpeed]);

  useEffect(() => {
    localStorage.setItem("grove_voice_pitch", String(voicePitch));
  }, [voicePitch]);

  useEffect(() => {
    localStorage.setItem("grove_voice_volume", String(voiceVolume));
  }, [voiceVolume]);
  
  // Choose online or offline AI mode (defaults to online)
  const [aiEngine, setAiEngine] = useState<"online" | "offline" | "hybrid-auto">(() => {
    const saved = localStorage.getItem("grove_ai_engine");
    if (saved === "online" || saved === "offline" || saved === "hybrid-auto") {
      return saved;
    }
    return "online";
  });

  // Keep track of the actual browser network connection status
  const [isBrowserOnline, setIsBrowserOnline] = useState<boolean>(() => 
    typeof navigator !== "undefined" ? navigator.onLine : true
  );

  useEffect(() => {
    const handleOnline = () => setIsBrowserOnline(true);
    const handleOffline = () => {
      setIsBrowserOnline(false);
      // Auto upgrade/suggest switching to local mode if they go completely offline
    };

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  // Save selection
  useEffect(() => {
    localStorage.setItem("grove_ai_engine", aiEngine);
  }, [aiEngine]);

  // Load conversation thread when persona changes
  useEffect(() => {
    const storageKey = `gemini_chat_${selectedPersona.id}`;
    const cached = localStorage.getItem(storageKey);
    if (cached) {
      try {
        const parsed = JSON.parse(cached);
        // Map string dates back to Date instances
        const mapped = parsed.map((m: any) => ({
          ...m,
          timestamp: new Date(m.timestamp),
        }));
        setMessages(mapped);
      } catch (e) {
        console.error("Failed to parse cached chat history", e);
        loadDefaultGreeting();
      }
    } else {
      loadDefaultGreeting();
    }
  }, [selectedPersona]);

  // Sync current thread to local storage on update
  useEffect(() => {
    if (messages.length > 0) {
      const storageKey = `gemini_chat_${selectedPersona.id}`;
      localStorage.setItem(storageKey, JSON.stringify(messages));
    }
  }, [messages, selectedPersona]);

  const loadDefaultGreeting = () => {
    setMessages([
      {
        id: "greeting-" + selectedPersona.id,
        role: "model",
        text: selectedPersona.initialGreeting,
        timestamp: new Date(),
      },
    ]);
  };

  const handleSelectPersona = (persona: AssistantPersona) => {
    if (isGenerating) return; // Prevent switching while active
    setSelectedPersona(persona);
  };

  const handleSendMessage = async (textToSend: string) => {
    if (!textToSend.trim() || isGenerating) return;

    const userMessage: Message = {
      id: crypto.randomUUID(),
      role: "user",
      text: textToSend.trim(),
      timestamp: new Date(),
    };

    // Update UI immediately with user message
    const updatedMessages = [...messages, userMessage];
    setMessages(updatedMessages);
    setInput("");
    setIsGenerating(true);

    // Dynamic determination of whether to use self-contained local responses
    const shouldUseLocal = aiEngine === "offline" || !isBrowserOnline;

    if (shouldUseLocal) {
      try {
        const fullText = generateLocalResponse(textToSend.trim(), selectedPersona.id);
        const assistantId = crypto.randomUUID();

        const assistantMessage: Message = {
          id: assistantId,
          role: "model",
          text: "",
          timestamp: new Date(),
        };

        setMessages((prev) => [...prev, assistantMessage]);

        const characters = Array.from(fullText);
        let index = 0;
        let currentText = "";

        const streamStep = () => {
          if (index < characters.length) {
            const chunkSize = fullText.length > 800 ? 12 : fullText.length > 300 ? 6 : 4;
            const chunk = characters.slice(index, index + chunkSize).join("");
            currentText += chunk;
            index += chunkSize;

            setMessages((prev) =>
              prev.map((msg) =>
                msg.id === assistantId ? { ...msg, text: currentText } : msg
              )
            );

            setTimeout(streamStep, 5);
          } else {
            setIsGenerating(false);
            if (soundEnabled) {
              playChimeSound(0.15); // Cozy botanical tone
            }
          }
        };

        setTimeout(streamStep, 10);
        return;
      } catch (err: any) {
        console.error("Local matching failed:", err);
        setIsGenerating(false);
        return;
      }
    }

    try {
      // Compile message history including up to the last 1000 user messages (to maintain context correctly)
      const validHistory = updatedMessages.filter(
        (m) => !m.isError && (m.role === "user" || m.role === "model")
      );

      let userMessagesSeen = 0;
      let truncateIndex = 0;

      // Scan backwards to find the index where we exceed 1000 user messages of conversation history
      for (let i = validHistory.length - 1; i >= 0; i--) {
        if (validHistory[i].role === "user") {
          userMessagesSeen++;
          if (userMessagesSeen > 1000) {
            truncateIndex = i + 1;
            break;
          }
        }
      }

      let slicedHistory = validHistory.slice(truncateIndex);

      // Ensure the history slice starts with a "user" message to guarantee standard alternating format
      if (slicedHistory.length > 1 && slicedHistory[0].role === "model") {
        slicedHistory = slicedHistory.slice(1);
      }

      const contentsPayload = slicedHistory.map((m) => ({
        role: m.role,
        parts: [{ text: m.text }],
      }));

      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          contents: contentsPayload,
          systemInstruction: selectedPersona.systemInstruction,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || `Server returned status ${response.status}`);
      }

      const data = await response.json();
      const fullText = data.text || "I was unable to formulate a response.";
      const assistantId = crypto.randomUUID();

      const assistantMessage: Message = {
        id: assistantId,
        role: "model",
        text: "",
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, assistantMessage]);

      const characters = Array.from(fullText);
      let index = 0;
      let currentText = "";

      const streamStep = () => {
        if (index < characters.length) {
          const chunkSize = fullText.length > 800 ? 6 : fullText.length > 300 ? 3 : 1;
          const chunk = characters.slice(index, index + chunkSize).join("");
          currentText += chunk;
          index += chunkSize;

          setMessages((prev) =>
            prev.map((msg) =>
              msg.id === assistantId ? { ...msg, text: currentText } : msg
            )
          );

          setTimeout(streamStep, 10);
        } else {
          setIsGenerating(false);
          if (soundEnabled) {
            playChimeSound(0.15); // Cozy botanical tone
          }
        }
      };

      setTimeout(streamStep, 10);

    } catch (error: any) {
      console.error("Chat communication fails:", error);
      const errorMessage: Message = {
        id: crypto.randomUUID(),
        role: "model",
        text: `**Connection Error**: Failed to receive response from Gemini.\n\n*Details: ${error.message || "Please make sure your server is online, and verify your GEMINI_API_KEY is properly saved inside your **Settings > Secrets** panel."}*\n\n💡 **Tip**: You can toggle on the **Local Offline AI Engine** inside our engine selector in the header to study responses instantly without any API keys or network connection!`,
        timestamp: new Date(),
        isError: true,
      };
      setMessages((prev) => [...prev, errorMessage]);
      setIsGenerating(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleSendMessage(input);
  };

  const handleClearHistory = () => {
    if (window.confirm("Are you sure you want to clear the conversation history for " + selectedPersona.name + "?")) {
      const storageKey = `gemini_chat_${selectedPersona.id}`;
      localStorage.removeItem(storageKey);
      loadDefaultGreeting();
    }
  };

  const handleCopyText = (text: string, id: string) => {
    navigator.clipboard.writeText(text).then(() => {
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
    });
  };

  const handleExportConversation = (format: "txt" | "md") => {
    if (messages.length === 0) return;

    let content = "";
    if (format === "md") {
      content = `# Chat session with ${selectedPersona.name} (${selectedPersona.description})\n`;
      content += `Exported on: ${new Date().toLocaleString()}\n\n---\n\n`;
      messages.forEach((msg) => {
        const roleName = msg.role === "user" ? "You" : selectedPersona.name;
        content += `### **${roleName}** *[${msg.timestamp.toLocaleString()}]*\n\n${msg.text}\n\n---\n\n`;
      });
    } else {
      content = `==================================================\n`;
      content += `Chat Session with ${selectedPersona.name}\n`;
      content += `Exported on: ${new Date().toLocaleString()}\n`;
      content += `==================================================\n\n`;
      messages.forEach((msg) => {
        const roleName = msg.role === "user" ? "You" : selectedPersona.name;
        content += `[${msg.timestamp.toLocaleString()}] ${roleName.toUpperCase()}:\n`;
        content += `${msg.text.replace(/\*\*/g, "").replace(/\*/g, "")}\n`;
        content += `\n---------------------------------------------\n\n`;
      });
    }

    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `grove_chat_${selectedPersona.id}_${new Date().toISOString().slice(0, 10)}.${format}`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const activeSuggestions = SUGGESTIONS[selectedPersona.id] || [
    { id: "custom-sug-1", label: "Creative Spark ☄️", promptText: "Let us explore an engaging creative check-in or simple thought experiment together." },
    { id: "custom-sug-2", label: "Somatic Check-In 🌿", promptText: "Guide me to evaluate my posture and physical tension, checking in with my senses." },
    { id: "custom-sug-3", label: "Cozy Reflection ☕", promptText: "Share a small inspiring nature quote or peaceful metaphor that can help ground my day." }
  ];
  const userMessageCount = messages.filter((m) => m.role === "user").length;

  const bgClass =
    backgroundStyle === "chill"
      ? "animate-gradient-chill"
      : backgroundStyle === "slow"
      ? "animate-gradient-slow"
      : backgroundStyle === "pulse"
      ? "animate-gradient-pulse"
      : "bg-[#F5F5F0]";

  return (
    <div className={`flex flex-col h-screen text-[#4A4A3F] overflow-hidden font-sans transition-all duration-[1000ms] ${bgClass}`}>
      {/* Header Bar */}
      <header className="bg-[#E9E9E0]/60 backdrop-blur-md border-b border-[#D9D9CF]/80 px-4 py-3.5 md:py-4 shrink-0 z-10 shadow-xs relative">
        <div className="max-w-4xl mx-auto flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-2xl bg-[#8A9A5B] border border-[#9AAB6C] text-white flex items-center justify-center shadow-md shadow-[#8A9A5B]/10 hover:rotate-3 transition-transform duration-300 select-none">
              <Bot className="h-5 w-5 animate-pulse text-amber-100" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <h1 className="text-base md:text-lg font-serif font-bold tracking-tight text-[#4A4A3F] leading-none">
                  Grove AI
                </h1>
                <span className="hidden xs:inline-block px-1.5 py-0.5 rounded-full text-[8.5px] bg-white border border-[#D9D9CF] text-[#9A9A8B] font-bold uppercase tracking-wider font-mono">
                  Socratic Space
                </span>
              </div>
              <p className="text-[10px] text-[#9A9A8B] tracking-[0.06em] font-medium mt-1 uppercase max-w-[120px] xs:max-w-none truncate">
                {selectedPersona.name}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2">
            {/* AI Engine Switcher (Online Cloud vs. Offline Local) */}
            <div className="flex items-center bg-white border border-[#D9D9CF] rounded-xl p-0.5 shadow-2xs overflow-hidden">
              <button
                type="button"
                onClick={() => {
                  if (!isBrowserOnline) {
                    alert("You are currently disconnected from internet. Please reconnect to toggle Online Cloud Mode.");
                    return;
                  }
                  setAiEngine("online");
                }}
                className={`flex items-center gap-1 py-1 px-2 md:px-3 rounded-lg text-[9px] md:text-xs font-bold transition-all duration-300 cursor-pointer select-none uppercase tracking-wider ${
                  aiEngine === "online" && isBrowserOnline
                    ? "bg-[#624A2E] text-[#F5F5F0]"
                    : "text-[#9A9A8B] hover:text-[#4A4A3F]"
                }`}
                title="Use Live Cloud Gemini API"
              >
                <Globe className="h-2.5 w-2.5 shrink-0" />
                <span className="hidden sm:inline">Online</span>
              </button>
              <button
                type="button"
                onClick={() => setAiEngine("offline")}
                className={`flex items-center gap-1 py-1 px-2 md:px-3 rounded-lg text-[9px] md:text-xs font-bold transition-all duration-300 cursor-pointer select-none uppercase tracking-wider ${
                  aiEngine === "offline" || !isBrowserOnline
                    ? "bg-[#8A9A5B] text-white"
                    : "text-[#9A9A8B] hover:text-[#4A4A3F]"
                }`}
                title="Use offline browser-based response engine"
              >
                <Cpu className="h-2.5 w-2.5 shrink-0" />
                <span>Offline</span>
              </button>
            </div>

            {/* Consolidated Mind Space Toggler */}
            <button
              onClick={() => setIsMindHubOpen(true)}
              className="flex items-center gap-1.5 text-[10px] md:text-xs font-semibold bg-white text-[#4A4A3F] border border-[#D9D9CF] hover:bg-[#EAEAE0] px-2.5 sm:px-3 py-1.5 rounded-xl transition-all duration-300 cursor-pointer select-none hover:-translate-y-0.5"
              title="Launch Breathing, Journaling, or Socratic Oracle Cards"
            >
              <Wind className="h-3.5 w-3.5 text-[#8A9A5B] animate-spin-slow" />
              <span className="uppercase tracking-widest hidden sm:inline">Mind Space</span>
              <span className="uppercase tracking-widest sm:hidden font-semibold font-sans">Mind</span>
            </button>

            {/* Consolidated Aura Settings Drawer Toggler */}
            <button
              onClick={() => setIsZenStudioOpen(true)}
              className={`flex items-center gap-1.5 text-[10px] md:text-xs font-semibold px-2.5 sm:px-3 py-1.5 rounded-xl border transition-all duration-300 cursor-pointer select-none hover:-translate-y-0.5 ${
                isZenStudioOpen
                  ? "bg-[#8A9A5B] text-white border-[#8A9A5B] shadow-xs"
                  : "bg-white text-[#4A4A3F] border-[#D9D9CF] hover:bg-[#EAEAE0]"
              }`}
              title="Aesthetic & Ambient soundscape controls"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              <span className="uppercase tracking-widest hidden sm:inline">Settings</span>
              <span className="uppercase tracking-widest sm:hidden font-semibold font-sans">Settings</span>
            </button>
          </div>
        </div>
      </header>

      {/* Dynamic Persona Selection horizontal ribbon */}
      {!isReadingMode && (
        <PersonaSelector
          personas={allPersonas}
          selectedId={selectedPersona.id}
          onSelectPersona={handleSelectPersona}
          disabled={isGenerating}
          onAddPersonaClick={() => setIsCustomPersonaOpen(true)}
          onDeleteCustomPersona={handleDeleteCustomPersona}
        />
      )}

      {/* Offline Alert Info Banner */}
      {(aiEngine === "offline" || !isBrowserOnline) && (
        <div className="bg-[#FFEFEA] border-b border-[#E2725B]/20 py-2.5 px-4 text-center text-xs text-[#4A4A3F] font-sans flex items-center justify-center gap-2 animate-fade-in shrink-0 relative">
          <WifiOff className="h-4 w-4 text-[#E2725B] shrink-0" />
          <span>
            {(!isBrowserOnline) 
              ? `You are currently offline. Local In-Browser Simulation Engine automatically engaged.` 
              : `Local Offline Mode is Active. Responses are generated instantly with no network dependencies.`
            }
          </span>
          <button
            onClick={() => {
              if (isBrowserOnline) {
                setAiEngine("online");
              } else {
                alert("You are currently disconnected from the internet. Please restore connection first to go online.");
              }
            }}
            className="underline ml-1 font-bold text-[#8A9A5B] hover:text-[#624A2E] cursor-pointer"
          >
            {isBrowserOnline ? "Go Online" : "Check Network"}
          </button>
        </div>
      )}

      {/* Main Chat Area */}
      <main className="flex-1 flex flex-col min-h-0 bg-transparent relative">
        <ChatMessages
          messages={messages}
          isGenerating={isGenerating}
          onCopyText={handleCopyText}
          copiedId={copiedId}
          selectedPersona={selectedPersona}
          suggestions={activeSuggestions}
          onClickSuggestion={handleSendMessage}
          textSize={textSize}
          voiceSpeed={voiceSpeed}
          voicePitch={voicePitch}
          voiceVolume={voiceVolume}
        />
      </main>

      {/* Chat input box */}
      {!isReadingMode ? (
        <div className="bg-transparent">
          <ChatInput
            input={input}
            onChangeInput={setInput}
            onSubmit={handleSubmit}
            onClear={handleClearHistory}
            disabled={isGenerating}
            canClear={messages.length > 1}
            voiceVolume={voiceVolume}
            setVoiceVolume={setVoiceVolume}
          />
        </div>
      ) : (
        <div className="border-t border-[#D9D9CF] bg-[#F5F5F0]/60 backdrop-blur-md px-4 py-3 shrink-0 flex items-center justify-between">
          <p className="text-[10px] text-[#9A9A8B] uppercase tracking-[0.2em] font-medium font-sans mx-auto">
            Reading Mode is active • Click <button onClick={() => setIsReadingMode(false)} className="text-[#8A9A5B] underline hover:text-[#624A2E] font-bold cursor-pointer inline">Exit Reading Mode</button> or toggle button above to resume writing.
          </p>
        </div>
      )}

      {/* Breathing focus overlaid widget */}
      <BreathingWidget isOpen={isBreathingOpen} onClose={() => setIsBreathingOpen(false)} />

      {/* Zen Studio customization slider console */}
      {isZenStudioOpen && (
        <div className="fixed inset-0 bg-[#121210]/40 backdrop-blur-xs z-50 flex justify-end animate-fade-in">
          <div className="fixed inset-0" onClick={() => setIsZenStudioOpen(false)} />
          <div className="relative w-full max-w-sm bg-[#F5F5F0] h-full shadow-2xl border-l border-[#D9D9CF]/60 p-6 flex flex-col justify-between overflow-y-auto">
            <div>
              {/* Header */}
              <div className="flex items-center justify-between border-b border-[#D9D9CF] pb-4 mb-6">
                <div className="flex items-center gap-2">
                  <Sliders className="h-5 w-5 text-[#8A9A5B]" />
                  <h3 className="font-serif font-bold text-[#4A4A3F] text-sm uppercase tracking-wider">
                    Zen Studio Settings
                  </h3>
                </div>
                <button
                  onClick={() => setIsZenStudioOpen(false)}
                  className="p-1 px-2.5 text-[10px] font-bold uppercase tracking-widest text-[#4A4A3F] hover:text-[#624A2E] bg-white border border-[#D9D9CF] rounded-lg cursor-pointer"
                >
                  Save Style
                </button>
              </div>

              {/* SECTION: MINDFUL HABIT METRICS */}
              <div className="mb-6 space-y-2 animate-fade-in">
                <label className="text-[10px] font-bold text-[#9A9A8B] uppercase tracking-widest block pl-1">
                  🌿 Mindful Habit Metrics
                </label>
                <div className="bg-[#FFEFEA]/50 border border-[#E2725B]/20 rounded-2xl p-4 space-y-3 shadow-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-[#4A4A3F] font-semibold">Total Deep Breaths:</span>
                    <span className="text-xs font-mono font-bold bg-[#8A9A5B] text-white px-2.5 py-0.5 rounded-lg shadow-2xs">
                      {cumulativeBreaths} cycles
                    </span>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-[#4A4A3F] font-semibold">Dialogue Messages:</span>
                    <span className="text-xs font-mono font-bold bg-[#624A2E] text-[#F5F5F0] px-2.5 py-0.5 rounded-lg shadow-2xs">
                      {messages.length} lines
                    </span>
                  </div>

                  <div className="flex items-center justify-between border-t border-[#D9D9CF]/60 pt-2.5 text-[9px] uppercase font-bold text-[#9A9A8B] tracking-wider">
                    <span>Flow State Level:</span>
                    <span className="text-[#8A9A5B] font-bold text-[10px] tracking-wide">
                      {cumulativeBreaths >= 15 ? "🔥 Mindful Sage" : cumulativeBreaths >= 5 ? "🌿 Calming Stream" : "🌱 Gentle Seedling"}
                    </span>
                  </div>
                </div>
              </div>

              {/* SECTION: CONTINUOUS AMBIENT SOUNDSCAPES */}
              <div className="mb-6 space-y-2">
                <label className="text-[10px] font-bold text-[#9A9A8B] uppercase tracking-widest block pl-1">
                  🎧 Ambient Nature Soundscapes
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { id: "off", subtitle: "Silence", label: "🔇 Silent Air" },
                    { id: "crickets", subtitle: "Chirp", label: "🌲 Crickets" },
                    { id: "rain", subtitle: "Hum", label: "🌧️ Rainfall" },
                    { id: "waves", subtitle: "Sweep", label: "🌊 Stream" },
                  ].map((sound) => {
                    const isSelected = ambientSound === sound.id;
                    return (
                      <button
                        key={sound.id}
                        type="button"
                        onClick={() => {
                          setAmbientSound(sound.id as any);
                          if (soundEnabled && sound.id !== "off") {
                            playWaterDropSound(0.15);
                          }
                        }}
                        className={`p-3 text-left rounded-xl border transition-all duration-300 cursor-pointer select-none ${
                          isSelected
                            ? "bg-white border-[#8A9A5B] text-[#4A4A3F] shadow-xs scale-[1.03]"
                            : "bg-white/45 border-[#D9D9CF]/60 text-[#9A9A8B] hover:bg-white"
                        }`}
                      >
                        <span className="text-xs font-bold block text-[#4A4A3F]">{sound.label}</span>
                        <span className="text-[9px] text-[#9A9A8B] mt-0.5 block">{sound.subtitle}</span>
                      </button>
                    );
                  })}
                </div>
                
                {ambientSound !== "off" && (
                  <div className="space-y-1 bg-white p-3 rounded-xl border border-[#D9D9CF]/60 mt-1.5 animate-fade-in">
                    <div className="flex justify-between items-center text-[9px] font-bold text-[#9A9A8B]">
                      <span>AMBIENT AUDITORY VOLUME</span>
                      <span className="font-mono text-[#4A4A3F]">{Math.round(ambientVol * 100)}%</span>
                    </div>
                    <input
                      type="range"
                      min="0.0"
                      max="1.0"
                      step="0.05"
                      value={ambientVol}
                      onChange={(e) => setAmbientVol(parseFloat(e.target.value))}
                      className="w-full h-1 bg-[#D9D9CF]/40 rounded-lg appearance-none cursor-pointer accent-[#8A9A5B]"
                    />
                  </div>
                )}
              </div>

              {/* SECTION: SOLFEGGIO TUNER RESONANCE */}
              <div className="mb-6 space-y-2">
                <label className="text-[10px] font-bold text-[#9A9A8B] uppercase tracking-widest block pl-1">
                  🧘 Solfeggio Healing Frequencies
                </label>
                <p className="text-[10px] text-[#9A9A8B] pl-1 leading-normal pb-1">
                  Activate continuous acoustic resonators to ground your focus and mask background chatter.
                </p>
                <div className="grid grid-cols-2 gap-1.5">
                  {[
                    { id: "off", freqText: "Off", label: "🔇 Silent Air" },
                    { id: 396, freqText: "396 Hz", label: "🔴 Libera Fear" },
                    { id: 432, freqText: "432 Hz", label: "🟢 Earth Vibe" },
                    { id: 528, freqText: "528 Hz", label: "🟡 Solar Heart" },
                    { id: 639, freqText: "639 Hz", label: "🔵 Harmony Link" },
                  ].map((freq) => {
                    const isSelected = solfeggioFreq === freq.id;
                    return (
                      <button
                        key={freq.id}
                        type="button"
                        onClick={() => {
                          setSolfeggioFreq(freq.id as any);
                          if (soundEnabled && freq.id !== "off") {
                            playWaterDropSound(0.15);
                          }
                        }}
                        className={`p-2.5 text-left rounded-xl border transition-all duration-300 cursor-pointer select-none ${
                          isSelected
                            ? "bg-white border-[#8A9A5B] text-[#4A4A3F] shadow-xs scale-[1.02]"
                            : "bg-white/45 border-[#D9D9CF]/60 text-[#9A9A8B] hover:bg-white"
                        }`}
                      >
                        <span className="text-xs font-bold block text-[#4A4A3F]">{freq.label}</span>
                        <span className="text-[9px] text-[#9A9A8B] mt-0.5 block font-mono font-semibold">{freq.freqText}</span>
                      </button>
                    );
                  })}
                </div>

                {solfeggioFreq !== "off" && (
                  <div className="space-y-3 bg-white p-3 rounded-2xl border border-[#D9D9CF]/60 mt-1.5 animate-fade-in text-[#4A4A3F]">
                    {/* Style selector */}
                    <div className="space-y-1">
                      <label className="text-[9px] font-bold text-[#9A9A8B] uppercase tracking-widest font-mono">
                        Resonance wave shape:
                      </label>
                      <div className="flex bg-stone-50 border border-[#D9D9CF]/40 rounded-lg p-0.5 overflow-hidden">
                        {[
                          { id: "sine", label: "Pure" },
                          { id: "triangle", label: "Warmth" },
                          { id: "sine-lfo", label: "Tides (LFO)" },
                        ].map((style) => (
                          <button
                            key={style.id}
                            type="button"
                            onClick={() => setSolfeggioStyle(style.id as any)}
                            className={`flex-1 py-1 text-center text-[10px] font-bold transition-all rounded-md cursor-pointer ${
                              solfeggioStyle === style.id
                                ? "bg-white text-[#4A4A3F] border border-[#D9D9CF]/30 shadow-2xs"
                                : "text-[#9A9A8B] hover:text-[#4A4A3F]"
                            }`}
                          >
                            {style.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Volume slider */}
                    <div className="space-y-1">
                      <div className="flex justify-between items-center text-[9px] font-bold text-[#9A9A8B]">
                        <span>RESONATOR VOLUME Scales</span>
                        <span className="font-mono text-[#4A4A3F]">{Math.round(solfeggioVol * 100)}%</span>
                      </div>
                      <input
                        type="range"
                        min="0.05"
                        max="1.0"
                        step="0.05"
                        value={solfeggioVol}
                        onChange={(e) => setSolfeggioVol(parseFloat(e.target.value))}
                        className="w-full h-1 bg-[#D9D9CF]/40 rounded-lg appearance-none cursor-pointer accent-[#8A9A5B]"
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* SECTION: BACKGROUND GRADIENT ANIMATION SPEED */}
              <div className="mb-6 space-y-2">
                <label className="text-[10px] font-bold text-[#9A9A8B] uppercase tracking-widest block pl-1">
                  Background Gradient Palette
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { id: "chill", label: "🌲 Chill Stream", desc: "40s fluid wind" },
                    { id: "slow", label: "🌿 slow Grove", desc: "25s soft swell" },
                    { id: "pulse", label: "🍁 Cozy Calm", desc: "12s warm pulse" },
                    { id: "solid", label: "⛰️ Solid Stone", desc: "No animation" },
                  ].map((style) => (
                    <button
                      key={style.id}
                      onClick={() => setBackgroundStyle(style.id as any)}
                      className={`p-3 text-left rounded-xl border transition-all duration-200 cursor-pointer ${
                        backgroundStyle === style.id
                          ? "bg-white border-[#8A9A5B] text-[#4A4A3F] shadow-xs"
                          : "bg-white/45 border-[#D9D9CF]/60 text-[#9A9A8B] hover:bg-white"
                      }`}
                    >
                      <span className="text-xs font-bold block text-[#4A4A3F]">{style.label}</span>
                      <span className="text-[9px] text-[#9A9A8B] mt-0.5 block">{style.desc}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* SECTION: TACTILE AUDIO FEEDBACK */}
              <div className="mb-6 space-y-3">
                <label className="text-[10px] font-bold text-[#9A9A8B] uppercase tracking-widest block pl-1">
                  Tactile Audio Feedback
                </label>
                <div className="flex items-center justify-between bg-white/70 border border-[#D9D9CF]/60 rounded-xl p-3">
                  <div>
                    <span className="text-xs font-bold text-[#4A4A3F] block">Aesthetic Audio Effects</span>
                    <span className="text-[9px] text-[#9A9A8B]">Keys click & completion chords</span>
                  </div>
                  <button
                    onClick={() => {
                      const next = !soundEnabled;
                      setSoundEnabled(next);
                      if (next) playWaterDropSound(0.25);
                    }}
                    className={`py-1.5 px-3.5 rounded-xl border text-[10px] font-bold uppercase tracking-wider transition-all duration-200 cursor-pointer ${
                      soundEnabled
                        ? "bg-[#8A9A5B] text-white border-[#8A9A5B]"
                        : "bg-white text-[#9A9A8B] border-[#D9D9CF]"
                    }`}
                  >
                    {soundEnabled ? "On" : "Off"}
                  </button>
                </div>
              </div>

              {/* SECTION: TEXT SIZING SCALE */}
              <div className="mb-6 space-y-2">
                <label className="text-[10px] font-bold text-[#9A9A8B] uppercase tracking-widest block pl-1">
                  Typography Text Sizing
                </label>
                <div className="flex items-center rounded-xl bg-white border border-[#D9D9CF] p-1 shadow-2xs overflow-hidden">
                  {(["xs", "sm", "md", "lg", "xl"] as const).map((size) => (
                    <button
                      key={size}
                      onClick={() => setTextSize(size)}
                      className={`flex-1 py-1.5 text-center text-xs font-bold uppercase tracking-wide transition-all duration-200 cursor-pointer ${
                        textSize === size
                          ? "bg-[#624A2E] text-white rounded-lg shadow-sm"
                          : "text-[#9A9A8B] hover:text-[#4A4A3F]"
                      }`}
                    >
                      {size}
                    </button>
                  ))}
                </div>
                <p className="text-[9.5px] text-[#9A9A8B] text-center pl-1 italic">
                  Dynamic size scales applied to dialogue messages
                </p>
              </div>

              {/* SECTION: VOICE SYNTH PARAMS */}
              <div className="mb-6 space-y-3 text-[#4A4A3F]">
                <label className="text-[10px] font-bold text-[#9A9A8B] uppercase tracking-widest block pl-1">
                  Voice Synthesis (TTS) Speed
                </label>
                
                {/* Voice Speed Slider */}
                <div className="space-y-1 bg-white p-3 rounded-xl border border-[#D9D9CF]/60">
                  <div className="flex justify-between items-center text-[10px] font-bold text-[#9A9A8B]">
                    <span>READING PACE</span>
                    <span className="font-mono text-[#4A4A3F]">{voiceSpeed}x</span>
                  </div>
                  <input
                    type="range"
                    min="0.5"
                    max="1.8"
                    step="0.1"
                    value={voiceSpeed}
                    onChange={(e) => setVoiceSpeed(parseFloat(e.target.value))}
                    className="w-full accent-[#8A9A5B] cursor-pointer"
                  />
                </div>

                {/* Voice Pitch Slider */}
                <div className="space-y-1 bg-white p-3 rounded-xl border border-[#D9D9CF]/60">
                  <div className="flex justify-between items-center text-[10px] font-bold text-[#9A9A8B]">
                    <span>TONE PITCH</span>
                    <span className="font-mono text-[#4A4A3F]">{voicePitch}</span>
                  </div>
                  <input
                    type="range"
                    min="0.5"
                    max="1.5"
                    step="0.1"
                    value={voicePitch}
                    onChange={(e) => setVoicePitch(parseFloat(e.target.value))}
                    className="w-full accent-[#8A9A5B] cursor-pointer"
                  />
                </div>

                {/* Voice Volume Level Slider */}
                <div className="space-y-1 bg-white p-3 rounded-xl border border-[#D9D9CF]/60">
                  <div className="flex justify-between items-center text-[10px] font-bold text-[#9A9A8B]">
                    <span>LOUDNESS (VOLUME)</span>
                    <span className="font-mono text-[#4A4A3F]">{Math.round(voiceVolume * 100)}%</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.05"
                    value={voiceVolume}
                    onChange={(e) => setVoiceVolume(parseFloat(e.target.value))}
                    className="w-full accent-[#8A9A5B] cursor-pointer"
                  />
                </div>
              </div>

              {/* SECTION: READING FOCUS STATE */}
              <div className="mb-6 space-y-2">
                <label className="text-[10px] font-bold text-[#9A9A8B] uppercase tracking-widest block pl-1">
                  Reading focus state
                </label>
                <div className="flex items-center justify-between bg-white/70 border border-[#D9D9CF]/60 rounded-xl p-3">
                  <div>
                    <span className="text-xs font-bold text-[#4A4A3F] block">Quiet Reading Mode</span>
                    <span className="text-[9px] text-[#9A9A8B]">Hides auxiliary layouts</span>
                  </div>
                  <button
                    onClick={() => {
                      setIsReadingMode(!isReadingMode);
                      if (soundEnabled) playWaterDropSound(0.2);
                    }}
                    className={`py-1.5 px-3 rounded-xl border text-[10px] font-bold uppercase tracking-wider transition-all duration-200 cursor-pointer select-none ${
                      isReadingMode
                        ? "bg-[#624A2E] text-white border-[#624A2E]"
                        : "bg-white text-[#9A9A8B] border-[#D9D9CF] hover:bg-[#EAEAE0]"
                    }`}
                  >
                    {isReadingMode ? "Active" : "Quiet"}
                  </button>
                </div>
              </div>

              {/* SECTION: CONVERSATION PORTABILITY */}
              <div className="mb-6 space-y-2">
                <label className="text-[10px] font-bold text-[#9A9A8B] uppercase tracking-widest block pl-1">
                  Transcript Portability
                </label>
                <p className="text-[10px] text-[#9A9A8B] pl-1 leading-normal pb-1">
                  Download a local copy of this conversation transcript:
                </p>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => handleExportConversation("md")}
                    className="flex items-center justify-center gap-1.5 py-2 px-3 bg-white hover:bg-[#EAEAE0] border border-[#D9D9CF] rounded-xl text-[10px] font-bold uppercase tracking-wider text-[#4A4A3F] cursor-pointer text-center select-none"
                  >
                    <Download className="h-3 w-3 text-[#8A9A5B]" />
                    <span>Markdown</span>
                  </button>
                  <button
                    onClick={() => handleExportConversation("txt")}
                    className="flex items-center justify-center gap-1.5 py-2 px-3 bg-white hover:bg-[#EAEAE0] border border-[#D9D9CF] rounded-xl text-[10px] font-bold uppercase tracking-wider text-[#4A4A3F] cursor-pointer text-center select-none"
                  >
                    <Download className="h-3 w-3 text-[#8A9A5B]" />
                    <span>Plain Text</span>
                  </button>
                </div>
              </div>

              {/* SECTION: CONNECTION DIAGNOSTIC */}
              <div className="mb-6 space-y-2">
                <label className="text-[10px] font-bold text-[#9A9A8B] uppercase tracking-widest block pl-1">
                  Connection Health
                </label>
                <div className="flex items-center justify-between bg-white border border-[#D9D9CF]/60 p-3 rounded-xl text-xs font-semibold text-[#4A4A3F]">
                  <span>System Linkage:</span>
                  <div className="flex items-center gap-1.5">
                    {isBrowserOnline ? (
                      <>
                        <Wifi className="h-3.5 w-3.5 text-emerald-600 animate-pulse" />
                        <span className="uppercase text-[9px] text-[#8A9A5B] font-bold">Online</span>
                      </>
                    ) : (
                      <>
                        <WifiOff className="h-3.5 w-3.5 text-red-500 animate-pulse" />
                        <span className="uppercase text-[9px] text-red-500 font-bold">Disconnected</span>
                      </>
                    )}
                  </div>
                </div>
              </div>

              {/* SECTION: CLEAR DIALOGUE MEMORY */}
              {messages.length > 0 && (
                <div className="mb-6 space-y-2">
                  <label className="text-[10px] font-bold text-[#9A9A8B] uppercase tracking-widest block pl-1">
                    Dialogue Memory
                  </label>
                  <button
                    onClick={() => {
                      if (confirm("Reset current dialogue history? This action is permanent.")) {
                        handleClearHistory();
                        setIsZenStudioOpen(false);
                      }
                    }}
                    className="w-full flex items-center justify-center gap-1.5 py-2.5 bg-red-50 hover:bg-red-100 border border-red-200/40 rounded-xl text-[10px] font-bold uppercase tracking-wider text-red-600 transition-all cursor-pointer select-none"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Clear Chat Memory</span>
                  </button>
                </div>
              )}
            </div>

            {/* Bottom Credit */}
            <div className="border-t border-[#D9D9CF] pt-4 mt-4 text-center pb-2">
              <span className="text-[8px] tracking-[0.25em] font-sans font-bold text-[#9A9A8B] uppercase select-none">
                Grove Craft Space • 2026
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Custom Persona Builder Overlay */}
      <CustomPersonaModal
        isOpen={isCustomPersonaOpen}
        onClose={() => setIsCustomPersonaOpen(false)}
        onSave={handleSaveCustomPersona}
      />

      {/* Gratitude & Reflections Ledger Overlay */}
      <GratitudeJournal
        isOpen={isGratitudeOpen}
        onClose={() => setIsGratitudeOpen(false)}
        onSelectSuggestionPrompt={(text) => handleSendMessage(text)}
      />

      {/* Socratic Wisdom Deck Overlay */}
      <DailyOracle
        isOpen={isOracleOpen}
        onClose={() => setIsOracleOpen(false)}
        onSelectPrompt={(text) => handleSendMessage(text)}
        soundEnabled={soundEnabled}
        playChime={playChimeSound}
      />

      {/* Consolidated Mind Space Selector Overlay */}
      {isMindHubOpen && (
        <div className="fixed inset-0 bg-[#121210]/50 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0" onClick={() => setIsMindHubOpen(false)} />
          <div className="relative w-full max-w-md bg-[#F4F4EE] border border-[#D9D9CF] rounded-3xl overflow-hidden shadow-2xl p-6 space-y-5 animate-fade-in">
            
            <div className="flex items-center justify-between border-b border-[#D9D9CF] pb-3">
              <div className="flex items-center gap-2">
                <Wind className="h-5 w-5 text-[#8A9A5B] animate-spin-slow" />
                <h3 className="font-serif font-bold text-[#4A4A3F] text-sm uppercase tracking-wider">
                  Mind Space Hub
                </h3>
              </div>
              <button
                onClick={() => setIsMindHubOpen(false)}
                className="text-[10px] font-bold uppercase tracking-widest text-[#9A9A8B] hover:text-[#4A4A3F] px-2.5 py-1.5 bg-white border border-[#D9D9CF] rounded-lg transition-all"
              >
                Close
              </button>
            </div>

            <p className="text-xs text-[#9A9A8B] leading-relaxed">
              Activate organic focusing techniques & reflective workflows to anchor your attention.
            </p>

            <div className="grid grid-cols-1 gap-3">
              {[
                {
                  id: "breathing",
                  title: "Breathing Lab timer",
                  desc: "Regulate your nerve system with slow cohesive cycles.",
                  color: "text-[#8A9A5B] bg-[#8A9A5B]/10 border-[#8A9A5B]/10",
                  action: () => {
                    setIsBreathingOpen(true);
                    setIsMindHubOpen(false);
                  }
                },
                {
                  id: "gratitude",
                  title: "Mind Gratitude Ledger",
                  desc: "Step back to document three things you are grateful for.",
                  color: "text-[#E2725B] bg-[#E2725B]/10 border-[#E2725B]/10",
                  action: () => {
                    setIsGratitudeOpen(true);
                    setIsMindHubOpen(false);
                  }
                },
                {
                  id: "wisdom",
                  title: "Socratic Wisdom cards",
                  desc: "Draw organic allegories and natural metaphors.",
                  color: "text-amber-500 bg-amber-500/10 border-amber-500/10",
                  action: () => {
                    setIsOracleOpen(true);
                    setIsMindHubOpen(false);
                  }
                }
              ].map((service) => {
                const IconComponent = service.id === "breathing" ? Wind : service.id === "gratitude" ? Heart : Sparkles;
                return (
                  <button
                    key={service.id}
                    onClick={service.action}
                    className="flex items-start text-left p-4 rounded-2xl bg-white border border-[#D9D9CF]/60 hover:border-[#8A9A5B] transition-all duration-300 shadow-2xs hover:shadow-xs cursor-pointer group"
                  >
                    <div className={`p-2.5 rounded-xl border mr-3.5 ${service.color} group-hover:scale-105 transition-transform`}>
                      <IconComponent className="h-5 w-5" />
                    </div>
                    <div className="flex-1">
                      <h4 className="text-xs font-bold uppercase tracking-wide text-[#4A4A3F] font-sans">
                        {service.title}
                      </h4>
                      <p className="text-[11px] text-[#9A9A8B] mt-0.5 leading-relaxed">
                        {service.desc}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>

            <p className="text-center text-[9px] text-[#9A9A8B] uppercase tracking-[0.15em] pt-2">
              🌾 cultivate stillness
            </p>

          </div>
        </div>
      )}
    </div>
  );
}
