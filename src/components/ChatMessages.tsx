import { useEffect, useRef, useState } from "react";
import { Message, AssistantPersona } from "../types";
import Markdown from "react-markdown";
import { Sparkles, User, AlertCircle, Bot, Copy, Check, Lock, Unlock, ArrowRight, HelpCircle, Volume2, VolumeX, BarChart } from "lucide-react";
import * as Icons from "lucide-react";
import React from "react";

interface ChatMessagesProps {
  messages: Message[];
  isGenerating: boolean;
  onCopyText: (text: string, id: string) => void;
  copiedId: string | null;
  selectedPersona: AssistantPersona;
  suggestions: { id: string; label: string; promptText: string }[];
  onClickSuggestion: (text: string) => void;
  textSize: "xs" | "sm" | "md" | "lg" | "xl";
  voiceSpeed: number;
  voicePitch: number;
  voiceVolume: number;
}

// Stateful CodeBlock component to allow copying code snippets easily
function CodeBlock({ language, code }: { language: string; code: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(code).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  return (
    <div className="my-4 overflow-hidden rounded-2xl border border-[#D9D9CF] bg-[#121210] shadow-md font-mono text-xs">
      <div className="flex justify-between items-center bg-[#1E1E1C] px-4 py-2 text-[10px] text-[#A9A9A1] font-sans border-b border-[#2D2D2A]">
        <span className="font-bold uppercase tracking-wider text-[#8A9A5B]">{language || "code"}</span>
        <button
          type="button"
          onClick={handleCopy}
          className="flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[10px] font-semibold uppercase tracking-wider bg-[#2D2D2A] hover:bg-[#3D3D3A] text-[#9A9A8B] hover:text-[#FBFBFA] transition-all cursor-pointer select-none"
        >
          {copied ? (
            <>
              <Check className="h-3 w-3 text-[#8A9A5B]" />
              <span className="text-[#8A9A5B]">Copied</span>
            </>
          ) : (
            <>
              <Copy className="h-3 w-3" />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>
      <pre className="p-4 overflow-x-auto text-[#E5E5E0] leading-relaxed scrollbar-thin font-mono bg-[#0D0D0B]">
        <code>{code}</code>
      </pre>
    </div>
  );
}

export function ChatMessages({
  messages,
  isGenerating,
  onCopyText,
  copiedId,
  selectedPersona,
  suggestions,
  onClickSuggestion,
  textSize,
  voiceSpeed,
  voicePitch,
  voiceVolume,
}: ChatMessagesProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [lockToBottom, setLockToBottom] = useState(true);
  const [speakingId, setSpeakingId] = useState<string | null>(null);

  // Stop speech synthesis on absolute unmount
  useEffect(() => {
    return () => {
      if (typeof window !== "undefined" && window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const speakMessage = (text: string, id: string) => {
    if (typeof window === "undefined" || !window.speechSynthesis) return;

    if (speakingId === id) {
      window.speechSynthesis.cancel();
      setSpeakingId(null);
      return;
    }

    window.speechSynthesis.cancel();

    // Natural clean prose for voice synthesis
    const cleanedText = text
      .replace(/\*\*([^*]+)\*\*/g, "$1")
      .replace(/\*([^*]+)\*/g, "$1")
      .replace(/```[\s\S]*?```/g, "[Program code block omitted]")
      .replace(/`([^`]+)`/g, "$1")
      .trim();

    const utterance = new SpeechSynthesisUtterance(cleanedText);
    
    // Attempt to locate a high contrast native English speaker flow
    const voices = window.speechSynthesis.getVoices();
    const desiredVoice = voices.find(v => v.lang.startsWith("en-US") && v.name.includes("Google")) 
                     || voices.find(v => v.lang.startsWith("en"));
    if (desiredVoice) {
      utterance.voice = desiredVoice;
    }

    utterance.rate = voiceSpeed;
    utterance.pitch = voicePitch;
    utterance.volume = voiceVolume;

    utterance.onend = () => {
      setSpeakingId(null);
    };

    utterance.onerror = () => {
      setSpeakingId(null);
    };

    setSpeakingId(id);
    window.speechSynthesis.speak(utterance);
  };

  // Auto-scroll to bottom of messages on update if locked
  useEffect(() => {
    if (lockToBottom && containerRef.current) {
      containerRef.current.scrollTop = containerRef.current.scrollHeight;
    }
  }, [messages, isGenerating, lockToBottom]);

  // Handle scroll events to dynamically update lock state
  const handleScroll = () => {
    if (!containerRef.current) return;
    const { scrollTop, scrollHeight, clientHeight } = containerRef.current;
    
    // Check if user is scrolled near the bottom (100px buffer)
    const isNearBottom = scrollHeight - scrollTop - clientHeight < 100;
    
    if (!isNearBottom && lockToBottom) {
      setLockToBottom(false);
    } else if (isNearBottom && !lockToBottom) {
      setLockToBottom(true);
    }
  };

  // Dynamically load the icon component for the current chatbot persona
  const PersonaIcon = (Icons as any)[selectedPersona.iconName] || Bot;

  return (
    <div className="flex-1 flex flex-col min-h-0 relative">
      <div
        ref={containerRef}
        onScroll={handleScroll}
        className="flex-1 overflow-y-auto px-4 py-6 scroll-smooth scrollbar-thin"
      >
        <div className="max-w-3xl mx-auto space-y-6 flex flex-col">
          
          {/* Enhanced Welcome dashboard if conversation just starting */}
          {messages.length <= 1 ? (
            <div className="py-8 px-2 flex flex-col items-center">
              {/* Animated Core Icon */}
              <div className="relative mb-6">
                <div className="absolute inset-0 rounded-full bg-[#8A9A5B]/10 blur-xl animate-pulse scale-125" />
                <div className="relative h-20 w-20 rounded-3xl bg-[#8A9A5B] border border-[#9AAB6C] text-white flex items-center justify-center shadow-lg transition-transform duration-500 hover:rotate-6">
                  <PersonaIcon className="h-10 w-10 animate-bounce" />
                </div>
              </div>

              {/* Serif Title and Description card */}
              <div className="text-center max-w-xl mb-8">
                <span className="px-2.5 py-1 rounded-full text-[10px] bg-[#8A9A5B]/10 border border-[#8A9A5B]/20 text-[#8A9A5B] font-bold uppercase tracking-[0.2em]">
                  Grove AI Space
                </span>
                <h2 className="text-2xl md:text-3xl font-serif font-semibold tracking-tight text-[#4A4A3F] mt-3">
                  {selectedPersona.name}
                </h2>
                <p className="text-xs md:text-sm text-[#9A9A8B] mt-2 leading-relaxed max-w-md mx-auto">
                  {selectedPersona.description}
                </p>
              </div>

              {/* Initial Greeting Bubble */}
              {messages[0] && (
                <div className="w-full max-w-2xl bg-white border border-[#D9D9CF]/80 rounded-[2rem] rounded-tl-none p-6 md:p-8 shadow-xs border-b-2 hover:shadow-md transition-shadow duration-300 relative group mb-10">
                  <span className="absolute -left-2.5 top-0 w-0 h-0 border-y-[12px] border-y-transparent border-r-[12px] border-r-white drop-shadow-[-1px_1px_0px_#D9D9CF]" />
                  <div className="prose max-w-none text-sm md:text-base text-[#4A4A3F] leading-relaxed font-sans">
                    <p className="font-medium text-[#4A4A3F]">{messages[0].text}</p>
                  </div>
                  {/* Subtle decorative quote marker or metadata */}
                  <div className="mt-4 pt-4 border-t border-[#F0F0EB] flex items-center justify-between text-[10px] text-[#9A9A8B] uppercase font-bold tracking-widest">
                    <span>Direct Dialogue</span>
                    <span>Ready</span>
                  </div>
                </div>
              )}

              {/* Curated Suggestion Grid */}
              {suggestions.length > 0 && (
                <div className="w-full max-w-2xl animate-fade-in">
                  <div className="flex items-center gap-2.5 mb-4">
                    <HelpCircle className="h-4 w-4 text-[#8A9A5B] shrink-0" />
                    <h3 className="text-[10px] font-bold text-[#9A9A8B] uppercase tracking-[0.2em] font-sans">
                      Curated Starting Prompts
                    </h3>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 w-full">
                    {suggestions.map((s) => (
                      <button
                        key={s.id}
                        id={`suggestion-${s.id}`}
                        onClick={() => onClickSuggestion(s.promptText)}
                        disabled={isGenerating}
                        className="group flex flex-col justify-between gap-4 p-4 rounded-2xl border border-[#D9D9CF] bg-white hover:bg-[#E9E9E0]/40 text-left transition-all duration-300 shadow-xs hover:shadow-md cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed hover:-translate-y-0.5 border-b-2"
                      >
                        <span className="text-xs font-semibold uppercase tracking-wider text-[#4A4A3F] leading-relaxed flex-1">
                          {s.label}
                        </span>
                        <div className="flex items-center justify-between mt-1 pt-2 border-t border-dashed border-[#F0F0EB] w-full">
                          <span className="text-[9px] text-[#9A9A8B] font-mono uppercase tracking-widest font-bold">Use prompt</span>
                          <ArrowRight className="h-3.5 w-3.5 text-[#B9B9AF] group-hover:text-[#4A4A3F] group-hover:translate-x-1 transition-all shrink-0" />
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}

            </div>
          ) : (
            // If conversation is already in progress, show standard feed
            messages.map((message) => {
              const isUser = message.role === "user";
              // Skip the first message if it's the welcome greeting to avoid redundancy after beginning chat
              if (!isUser && message.id.startsWith("greeting")) {
                return null;
              }

              return (
                <div
                  key={message.id}
                  className={`flex gap-3 md:gap-4 max-w-full animate-fade-in ${
                    isUser ? "flex-row-reverse" : "flex-row"
                  }`}
                >
                  {/* Dynamic Avatar */}
                  <div
                    className={`h-9 w-9 md:h-10 md:w-10 rounded-2xl flex items-center justify-center shrink-0 border transition-all duration-300 shadow-xs ${
                      isUser
                        ? "bg-[#E2725B] border-[#E2725B] text-white"
                        : message.isError
                        ? "bg-red-50 border-red-200 text-red-500"
                        : "bg-[#8A9A5B] border-[#8A9A5B] text-white"
                    }`}
                  >
                    {isUser ? (
                      <User className="h-4 w-4 md:h-5 md:w-5" />
                    ) : message.isError ? (
                      <AlertCircle className="h-4 w-4 md:h-5 md:w-5" />
                    ) : (
                      <PersonaIcon className="h-4 w-4 md:h-5 md:w-5 animate-pulse" />
                    )}
                  </div>

                  {/* Bubble body wrapper */}
                  <div className="flex flex-col max-w-[85%]">
                    {/* Bubble Glass Container */}
                    <div
                      className={`relative group rounded-3xl px-5 py-4 shadow-xs border-b-2 transition-all duration-300 ${
                        isUser
                          ? "bg-[#FFEFEA]/20 border border-[#E2725B]/20 text-[#4A4A3F] rounded-tr-none hover:bg-[#FFEFEA]/40"
                          : message.isError
                          ? "bg-red-50/70 border border-red-200 text-red-700 rounded-tl-none"
                          : "bg-white border border-[#D9D9CF]/80 text-[#4A4A3F] rounded-tl-none hover:shadow-md"
                      }`}
                    >
                      {/* Interactive utility bar for copy & voice playback */}
                      {!isUser && !message.isError && (
                        <div className="absolute right-3 top-3 flex items-center gap-1 opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-all duration-200 z-10">
                          {/* Speak Button */}
                          <button
                            onClick={() => speakMessage(message.text, message.id)}
                            className={`p-1.5 rounded-lg border text-[#9A9A8B] hover:text-[#4A4A3F] transition-all duration-200 cursor-pointer shadow-xs ${
                              speakingId === message.id
                                ? "bg-[#8A9A5B]/20 border-[#8A9A5B] text-[#8A9A5B] animate-pulse"
                                : "bg-[#FBFBF9] border-[#D9D9CF] hover:bg-[#E9E9E0]"
                            }`}
                            title={speakingId === message.id ? "Stop voice reading" : "Listen to dialogue (TTS)"}
                          >
                            {speakingId === message.id ? (
                              <VolumeX className="h-3.5 w-3.5 text-amber-600" />
                            ) : (
                              <Volume2 className="h-3.5 w-3.5" />
                            )}
                          </button>

                          {/* Copy Button */}
                          <button
                            onClick={() => onCopyText(message.text, message.id)}
                            className="p-1.5 rounded-lg bg-[#FBFBF9] hover:bg-[#E9E9E0] border border-[#D9D9CF] text-[#9A9A8B] hover:text-[#4A4A3F] transition-all duration-200 cursor-pointer shadow-xs"
                            title="Copy dialogue response"
                          >
                            {copiedId === message.id ? (
                              <Check className="h-3.5 w-3.5 text-emerald-600" />
                            ) : (
                              <Copy className="h-3.5 w-3.5" />
                            )}
                          </button>
                        </div>
                      )}

                      {/* Render text with Markdown custom blocks and responsive text sizing */}
                      <div className={`prose max-w-none text-[#4A4A3F] ${
                        textSize === "xs" ? "text-[11px] leading-relaxed" :
                        textSize === "sm" ? "text-xs md:text-sm leading-relaxed" :
                        textSize === "md" ? "text-sm md:text-base leading-relaxed" :
                        textSize === "lg" ? "text-base md:text-lg leading-relaxed" :
                        "text-lg md:text-xl leading-relaxed"
                      }`}>
                        {isUser ? (
                          <p className="whitespace-pre-wrap text-[#4A4A3F] font-sans font-medium">{message.text}</p>
                        ) : (
                          <div className="markdown-body space-y-2 font-sans pr-14">
                            <Markdown
                              components={{
                                code({ node, className, children, ...props }) {
                                  const match = /language-(\w+)/.exec(className || "");
                                  const codeContent = String(children).replace(/\n$/, "");
                                  return match ? (
                                    <CodeBlock language={match[1]} code={codeContent} />
                                  ) : (
                                    <code className="px-1.5 py-0.5 rounded-md bg-amber-50/50 border border-amber-200/60 font-mono text-xs text-[#8A9A5B] font-bold">
                                      {children}
                                    </code>
                                  );
                                },
                                p: ({ children }) => <p className="mb-2 last:mb-0 text-[#4A4A3F] leading-relaxed font-sans">{children}</p>,
                                ul: ({ children }) => <ul className="list-disc pl-5 mb-3.5 space-y-1 text-[#4A4A3F]">{children}</ul>,
                                ol: ({ children }) => <ol className="list-decimal pl-5 mb-3.5 space-y-1 text-[#4A4A3F]">{children}</ol>,
                                li: ({ children }) => <li className="text-[#4A4A3F] font-sans">{children}</li>,
                                h1: ({ children }) => <h1 className="text-base md:text-lg font-serif font-bold border-b border-[#D9D9CF] pb-1 mt-4 mb-2 text-[#4A4A3F]">{children}</h1>,
                                h2: ({ children }) => <h2 className="text-sm md:text-base font-serif font-semibold mt-3.5 mb-2 text-[#4A4A3F]">{children}</h2>,
                                h3: ({ children }) => <h3 className="text-xs md:text-sm font-serif font-semibold mt-3 mb-1.5 text-[#4A4A3F]">{children}</h3>,
                                blockquote: ({ children }) => (
                                  <blockquote className="border-l-4 border-[#8A9A5B] pl-4 py-1 my-3 bg-[#8A9A5B]/10 text-[#4A4A3F] italic rounded-r-md">
                                    {children}
                                  </blockquote>
                                ),
                              }}
                            >
                              {message.text}
                            </Markdown>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Meta Time & Stats Indicator Row */}
                    <div
                      className={`mt-1.5 flex items-center gap-2 text-[9px] text-[#9A9A8B] uppercase font-bold font-sans tracking-[0.15em] ${
                        isUser ? "justify-end mr-1" : "justify-start ml-1"
                      }`}
                    >
                      <span>
                        {isUser ? "You" : selectedPersona.name} • {message.timestamp.toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                      {!message.isError && (
                        <>
                          <span className="text-[#D9D9CF] select-none">•</span>
                          <span className="flex items-center gap-0.5 text-[8.5px] tracking-wider text-[#A9A99F]" title="Character and word statistics">
                            <BarChart className="h-2.5 w-2.5 text-[#9A9A8B]/70" />
                            {message.text.length} ch / {message.text.split(/\s+/).filter(Boolean).length} w
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              );
            })
          )}

          {/* Assistant Generation Loader */}
          {isGenerating && messages.length > 1 && (
            <div className="flex gap-3 md:gap-4 max-w-full animate-pulse">
              <div className="h-9 w-9 md:h-10 md:w-10 rounded-2xl flex items-center justify-center bg-[#8A9A5B] text-white border border-[#8A9A5B] shadow-xs">
                <Sparkles className="h-4 w-4 md:h-5 md:w-5 inline-block" />
              </div>
              <div className="flex flex-col max-w-[85%]">
                <div className="bg-white border border-[#D9D9CF]/80 rounded-3xl rounded-tl-none px-6 py-4 flex items-center gap-1.5 shadow-xs">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#8A9A5B] animate-bounce [animation-delay:-0.3s]"></span>
                  <span className="h-2.5 w-2.5 rounded-full bg-[#8A9A5B] animate-bounce [animation-delay:-0.15s]"></span>
                  <span className="h-2.5 w-2.5 rounded-full bg-[#8A9A5B] animate-bounce"></span>
                </div>
                <span className="text-[9px] text-[#8A9A5B] mt-1.5 uppercase font-bold tracking-[0.15em] font-sans ml-1 animate-pulse">
                  Reflecting thoughts...
                </span>
              </div>
            </div>
          )}
        </div>
      </div>
      
      {/* Floating Lock Scroll controller */}
      <div className="absolute bottom-4 right-4 z-20">
        <button
          onClick={() => {
            const nextState = !lockToBottom;
            setLockToBottom(nextState);
            if (nextState && containerRef.current) {
              containerRef.current.scrollTop = containerRef.current.scrollHeight;
            }
          }}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border shadow-md text-[10px] md:text-xs font-bold font-sans uppercase tracking-[0.1em] transition-all duration-300 cursor-pointer select-none ${
            lockToBottom
              ? "bg-[#8A9A5B]/90 hover:bg-[#8A9A5B] text-white border-[#8A9A5B] hover:shadow-lg"
              : "bg-white/90 hover:bg-white text-[#4A4A3F] border-[#D9D9CF] hover:shadow-lg"
          }`}
          title={lockToBottom ? "Disable auto-scroll lock" : "Lock scroll to bottom"}
        >
          {lockToBottom ? (
            <>
              <Lock className="h-3 md:h-3.5 w-3 md:w-3.5 text-white" />
              <span>Scroll Locked</span>
            </>
          ) : (
            <>
              <Unlock className="h-3 md:h-3.5 w-3 md:w-3.5 text-[#8A9A5B]" />
              <span>Scroll Unlocked</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}
